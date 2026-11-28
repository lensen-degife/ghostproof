import { GoogleGenAI, type GenerateContentConfig, type GenerateContentResponse } from '@google/genai';

const DEFAULT_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
] as const;

const MAX_TRIES_PER_MODEL = 2;
const PER_CALL_TIMEOUT_MS = 10_500; // Google Gemini enforces >=10s minimum manual deadline
const MODEL_COOLDOWN_MS = 3 * 60 * 1000;

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const unhealthyUntil = new Map<string, number>();

export class ServiceUnavailableError extends Error {
  public readonly statusCode = 503;
  public readonly retryable = true;

  constructor(
    message = 'AI Referee is temporarily experiencing high demand across all backup models. No funds were moved — please retry in a few seconds.'
  ) {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}

function getModelChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const base = configured
    ? [configured, ...DEFAULT_FALLBACK_MODELS]
    : [...DEFAULT_FALLBACK_MODELS];
  const deduped = Array.from(new Set(base.filter(Boolean)));

  const now = Date.now();
  const healthy = deduped.filter((m) => (unhealthyUntil.get(m) ?? 0) <= now);
  const coolingDown = deduped.filter((m) => (unhealthyUntil.get(m) ?? 0) > now);
  return [...healthy, ...coolingDown];
}

function extractStatusAndMessage(err: unknown): { status?: number; message: string } {
  const rawMsg =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: unknown }).message)
        : String(err || 'Unknown Gemini error');

  let status: number | undefined;
  if (typeof err === 'object' && err !== null) {
    const maybeStatus = err as { status?: unknown; statusCode?: unknown; code?: unknown };
    const num = Number(maybeStatus.status ?? maybeStatus.statusCode ?? maybeStatus.code);
    if (Number.isInteger(num) && num >= 100 && num <= 599) {
      status = num;
    }
  }

  if (status === undefined) {
    const match = rawMsg.match(/\b(400|401|403|404|408|429|500|502|503|504)\b/);
    if (match) status = Number(match[1]);
  }

  return { status, message: rawMsg };
}

function isInvalidModelError(status: number | undefined, message: string): boolean {
  return (
    status === 404 ||
    /NOT_FOUND|not found|is not found|not supported for generateContent|model.*invalid/i.test(message)
  );
}

function isTimeoutError(status: number | undefined, message: string): boolean {
  return (
    status === 504 ||
    status === 408 ||
    /DEADLINE_EXCEEDED|timeout|timed out|AbortError|aborted/i.test(message)
  );
}

function isTransientError(status: number | undefined, message: string): boolean {
  if (status && [429, 500, 502, 503].includes(status)) {
    return true;
  }
  return /UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|ECONNRESET|ETIMEDOUT|fetch failed/i.test(
    message
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateWithFallback(params: {
  contents: string;
  config?: GenerateContentConfig;
}): Promise<{ response: GenerateContentResponse; modelUsed: string }> {
  const models = getModelChain();
  let lastStatus: number | undefined;

  for (const model of models) {
    for (let attempt = 1; attempt <= MAX_TRIES_PER_MODEL; attempt += 1) {
      try {
        const response = await genai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            ...params.config,
            abortSignal: AbortSignal.timeout(PER_CALL_TIMEOUT_MS),
            httpOptions: {
              ...params.config?.httpOptions,
              timeout: PER_CALL_TIMEOUT_MS,
            },
          },
        });
        unhealthyUntil.delete(model);
        return { response, modelUsed: model };
      } catch (err) {
        const { status, message } = extractStatusAndMessage(err);
        lastStatus = status ?? lastStatus;

        if (isInvalidModelError(status, message)) {
          unhealthyUntil.set(model, Date.now() + MODEL_COOLDOWN_MS * 4);
          console.warn(
            `[geminiClient] Model "${model}" unavailable (status=${status ?? 'NOT_FOUND'}); skipping.`
          );
          break;
        }

        if (isTimeoutError(status, message)) {
          unhealthyUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
          console.warn(
            `[geminiClient] Model "${model}" timed out (status=${status ?? 504}); failing over immediately.`
          );
          break;
        }

        if (isTransientError(status, message)) {
          if (attempt < MAX_TRIES_PER_MODEL) {
            const delayMs = 700 + Math.floor(Math.random() * 301);
            await sleep(delayMs);
            continue;
          }
          unhealthyUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
          console.warn(
            `[geminiClient] Model "${model}" failed after ${MAX_TRIES_PER_MODEL} tries (status=${status ?? 503}); failing over.`
          );
          break;
        }

        console.warn(
          `[geminiClient] Non-retryable error on model "${model}" (status=${status ?? 'unknown'}); failing over.`
        );
        break;
      }
    }
  }

  throw new ServiceUnavailableError(
    lastStatus === 401 || lastStatus === 403
      ? 'AI Referee credentials rejected upstream. No funds were moved — check server Gemini configuration.'
      : undefined
  );
}
