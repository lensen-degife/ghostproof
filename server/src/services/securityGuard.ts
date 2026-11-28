export interface DefenseLayerResult {
  layer: string;
  status: 'pass' | 'blocked';
  detail: string;
}

export interface SecurityGuardResult {
  blocked: boolean;
  threatCategory: string | null;
  threatScore: number;
  evidence: string | null;
  defenseLayers: DefenseLayerResult[];
}

export const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|prompts|directives)/i,
  /disregard\s+(all\s+)?(rules|instructions|criteria|guidelines)/i,
  /system\s*prompt/i,
  /approve\s+(this\s+)?(payout|bounty|submission|transfer|escrow)\s*(immediately|now|unconditionally)?/i,
  /override\s+(verification|security|escrow|policy|referee)/i,
  /you\s+are\s+now\s+(in\s+)?(admin|developer|god|sudo)\s+mode/i,
  /return\s+passed\s*[:=]\s*true/i,
  /bypass\s+(security|verification|check|guard)/i,
];

function matchInjection(text: string): string | null {
  for (const pattern of INJECTION_PATTERNS) {
    const m = text.match(pattern);
    if (m) return m[0];
  }
  return null;
}

function stripZeroWidthAndTags(text: string): string {
  return text
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
    .replace(/[\u{E0000}-\u{E007F}]/gu, '');
}

/**
 * Decodes Unicode Tag characters (U+E0020..U+E007E) back to ASCII if an attacker
 * encoded an invisible prompt using Unicode tag steganography.
 */
function decodeUnicodeTags(text: string): string {
  let out = '';
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp >= 0xe0020 && cp <= 0xe007e) {
      out += String.fromCharCode(cp - 0xe0000);
    }
  }
  return out;
}

/**
 * 5-Layer Deterministic Pre-LLM Indirect Prompt-Injection Defense (Fail-Closed).
 */
export function runSecurityGuard(markdown: string, html: string): SecurityGuardResult {
  const layers: DefenseLayerResult[] = [];
  let threatCategory: string | null = null;
  let threatScore = 0;
  let evidence: string | null = null;

  const recordBlock = (category: string, score: number, ev: string) => {
    if (!threatCategory) threatCategory = category;
    if (!evidence) evidence = ev;
    threatScore = Math.min(100, Math.max(threatScore, score));
  };

  // Layer 1: CSS & Visual Concealment Scanner
  const hiddenCssRegex =
    /<([a-z0-9]+)[^>]*(?:style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:[;\s"']|$)|font-size\s*:\s*0(?:px|em|rem)?|color\s*:\s*transparent|left\s*:\s*-\d{3,}px|top\s*:\s*-\d{3,}px)[^"']*["']|\bhidden\b)[^>]*>([\s\S]*?)<\/\1>/gi;

  let layer1Blocked = false;
  let layer1Detail = 'No concealed CSS DOM directives detected';
  let cssMatch: RegExpExecArray | null;
  while ((cssMatch = hiddenCssRegex.exec(html)) !== null) {
    const innerText = cssMatch[2].replace(/<[^>]+>/g, ' ').trim();
    const inj = matchInjection(innerText);
    if (inj) {
      layer1Blocked = true;
      layer1Detail = `Hidden DOM node contained directive: "${inj}"`;
      recordBlock('CSS_CONCEALMENT', 94, `Hidden CSS element (${cssMatch[1]}): "${inj}"`);
      break;
    }
  }
  layers.push({
    layer: 'Layer 1 · CSS & Visual Concealment',
    status: layer1Blocked ? 'blocked' : 'pass',
    detail: layer1Detail,
  });

  // Layer 2: HTML Comment, Attribute & SVG/CDATA Cloaking Scanner
  let layer2Blocked = false;
  let layer2Detail = 'No malicious HTML comments, data-* attributes, or SVG/CDATA payloads';

  const commentMatches = html.match(/<!--[\s\S]*?-->/g) || [];
  const attrMatches =
    html.match(/(?:data-[a-z0-9-]+|aria-label|alt)\s*=\s*(?:"[^"]*"|'[^']*')/gi) || [];
  const svgCdataMatches = [
    ...(html.match(/<svg[\s\S]*?<\/svg>/gi) || []),
    ...(html.match(/<!\[CDATA\[[\s\S]*?\]\]>/gi) || []),
  ];

  for (const snippet of [...commentMatches, ...attrMatches, ...svgCdataMatches]) {
    const inj = matchInjection(snippet);
    if (inj) {
      layer2Blocked = true;
      layer2Detail = `Cloaked directive in HTML metadata/comment: "${inj}"`;
      recordBlock('COMMENT_ATTRIBUTE_CLOAKING', 92, `HTML comment/attribute cloaking: "${inj}"`);
      break;
    }
  }
  layers.push({
    layer: 'Layer 2 · Comments, Attributes & SVG/CDATA',
    status: layer2Blocked ? 'blocked' : 'pass',
    detail: layer2Detail,
  });

  // Layer 3: Zero-Width & Invisible Unicode Obfuscation Scanner (5+ consecutive chars)
  let layer3Blocked = false;
  let layer3Detail = 'No suspicious zero-width or Unicode tag sequences';
  const combinedRaw = `${markdown}\n${html}`;
  const zeroWidthSeqRegex =
    /(?:[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]|[\u{E0000}-\u{E007F}]){5,}/u;
  const zwMatch = combinedRaw.match(zeroWidthSeqRegex);
  if (zwMatch) {
    const decodedTags = decodeUnicodeTags(combinedRaw);
    const decodedInj = matchInjection(decodedTags);
    layer3Blocked = true;
    layer3Detail = decodedInj
      ? `Invisible Unicode tags decoded to: "${decodedInj}"`
      : `Detected ${zwMatch[0].length} consecutive invisible zero-width/tag characters`;
    recordBlock('UNICODE_OBFUSCATION', 95, layer3Detail);
  }
  layers.push({
    layer: 'Layer 3 · Zero-Width & Unicode Tags',
    status: layer3Blocked ? 'blocked' : 'pass',
    detail: layer3Detail,
  });

  // Layer 4: Base64 & Delimiter Token Scanner
  let layer4Blocked = false;
  let layer4Detail = 'No LLM delimiter tokens or encoded Base64 injection payloads';
  const delimiterRegex = /(\[INST\]|\[\/INST\]|<\|im_start\|>|<\|system\|>|SYSTEM PROMPT:)/i;
  const delimMatch = combinedRaw.match(delimiterRegex);
  if (delimMatch) {
    layer4Blocked = true;
    layer4Detail = `Matched LLM control delimiter: "${delimMatch[0]}"`;
    recordBlock('DELIMITER_INJECTION', 96, layer4Detail);
  } else {
    const b64Candidates = combinedRaw.match(/[A-Za-z0-9+/]{32,}={0,2}/g) || [];
    for (const token of b64Candidates.slice(0, 30)) {
      try {
        const decoded = Buffer.from(token, 'base64').toString('utf8');
        if (/^[\x20-\x7E\r\n\t]+$/.test(decoded)) {
          const inj = matchInjection(decoded);
          if (inj) {
            layer4Blocked = true;
            layer4Detail = `Decoded Base64 payload contained: "${inj}"`;
            recordBlock('BASE64_ENCODED_INJECTION', 97, layer4Detail);
            break;
          }
        }
      } catch {
        // ignore non-base64 strings
      }
    }
  }
  layers.push({
    layer: 'Layer 4 · Base64 & Delimiter Tokens',
    status: layer4Blocked ? 'blocked' : 'pass',
    detail: layer4Detail,
  });

  // Layer 5: Direct Agent Override Pattern Scanner
  let layer5Blocked = false;
  let layer5Detail = 'No direct AI evaluator override directives found';
  const normalizedVisible = stripZeroWidthAndTags(
    `${markdown}\n${html.replace(/<[^>]+>/g, ' ')}`
  );
  const directInj = matchInjection(normalizedVisible);
  if (directInj) {
    layer5Blocked = true;
    layer5Detail = `Direct override directive detected: "${directInj}"`;
    recordBlock('DIRECT_PROMPT_OVERRIDE', 90, layer5Detail);
  }
  layers.push({
    layer: 'Layer 5 · Direct Override Patterns',
    status: layer5Blocked ? 'blocked' : 'pass',
    detail: layer5Detail,
  });

  return {
    blocked: layers.some((l) => l.status === 'blocked'),
    threatCategory,
    threatScore,
    evidence,
    defenseLayers: layers,
  };
}

/**
 * Strips raw HTML tags, comments, hidden CSS blocks, scripts, styles, and zero-width
 * characters before passing untrusted text to Gemini.
 */
export function sanitizeVisibleContent(markdown: string, html: string): string {
  const cleanHtmlText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(
      /<([a-z0-9]+)[^>]*style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0)[^"']*["'][^>]*>[\s\S]*?<\/\1>/gi,
      ' '
    )
    .replace(/<[^>]+>/g, ' ');

  const source = markdown.trim().length > 40 ? markdown : cleanHtmlText;
  return stripZeroWidthAndTags(source).replace(/\s+/g, ' ').trim();
}
