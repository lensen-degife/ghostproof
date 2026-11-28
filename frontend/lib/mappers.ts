/**
 * LIVE SOLANA DEVNET + SUPABASE FIELD MAPPERS
 * Maps live Express/Supabase responses including v2 security guard,
 * rubric criteria, content fingerprints, anti-cloaking, and appeal metadata.
 */

import { truncateAddress } from './utils';
import type {
  CreateEscrowInput,
  CriterionResult,
  DefenseLayerResult,
  Deliverable,
  Dispute,
  Escrow,
  EscrowStatus,
  Milestone,
  NotificationItem,
  PersistenceCheck,
  SubmissionRecord,
  Verdict,
  VerdictDecision,
  VerificationCheckItem,
} from '@/types';

export const API_ENDPOINTS = {
  health: '/health',
  escrowInfo: '/escrow/info',
  bounties: '/bounties',
  bountyById: (id: string) => `/bounties/${id}`,
  verifySubmission: '/submissions/verify',
  recheckSubmission: (id: string) => `/submissions/${id}/recheck`,
  verifyProof: (id: string) => `/submissions/${id}/verify-proof`,
  appealSubmission: (id: string) => `/submissions/${id}/appeal`,
  persistenceAutoRun: '/persistence/auto-run',
  transactions: '/transactions',
  audit: '/audit',
  stats: '/stats',
  solanaBalance: (address: string) => `/solana/balance/${address}`,
} as const;

export interface BackendStats {
  totalEscrows: number;
  totalSolReward: number;
  totalSolLocked: number;
  totalSolReleased: number;
  blockedInjections: number;
  verifiedSubmissions: number;
  pendingRechecks: number;
  completedEscrows: number;
}

export interface BackendTransaction {
  id: string;
  submission_id?: string;
  hash: string;
  escrow_id: string;
  escrow_title: string;
  type: 'tranche_1' | 'tranche_2';
  amount: number;
  currency: 'SOL';
  from_address: string;
  to_address: string;
  network: string;
  status: 'confirmed' | 'pending' | 'failed';
  created_at: string;
  explorer_url: string;
}

export interface BackendAuditEvent {
  id: string;
  escrow_id: string;
  escrow_title: string;
  actor: string;
  action: string;
  outcome: 'verified' | 'locked' | 'blocked' | 'released' | 'flagged' | 'info';
  detail: string;
  transcript: string;
  audio_url?: string | null;
  tx_hash?: string | null;
  confidence?: number | null;
  timestamp: string;
}

export interface BackendSubmission {
  id: string;
  bounty_id: string;
  worker_wallet: string;
  deliverable_url: string;
  status: string;
  injection_detected?: boolean;
  injection_evidence?: string | null;
  threat_category?: string | null;
  threat_score?: number | null;
  defense_layers?: DefenseLayerResult[] | null;
  criteria_results?: CriterionResult[] | null;
  initial_content_hash?: string | null;
  initial_word_count?: number | null;
  recheck_content_hash?: string | null;
  content_similarity?: number | null;
  cloaking_detected?: boolean | null;
  audit_hash?: string | null;
  appeal_reason?: string | null;
  appeal_status?: string | null;
  stage1_passed?: boolean;
  stage2_summary?: string | null;
  evidence_quotes?: string[] | null;
  audio_base64?: string | null;
  tranche1_tx?: string | null;
  tranche2_tx?: string | null;
  recheck_available_at?: string | null;
  created_at: string;
}

export interface BackendBounty {
  id: string;
  title: string;
  description: string;
  required_keywords?: string[] | null;
  acceptance_criteria?: string[] | null;
  funding_tx?: string | null;
  persistence_window_seconds?: number | null;
  reward_sol: number;
  client_wallet: string;
  status: string;
  created_at: string;
  submissions?: BackendSubmission[] | null;
}

export function mapSubmissionRecord(raw: BackendSubmission): SubmissionRecord {
  return {
    id: raw.id,
    bountyId: raw.bounty_id,
    workerWallet: raw.worker_wallet,
    deliverableUrl: raw.deliverable_url,
    status: raw.status,
    injectionDetected: Boolean(raw.injection_detected),
    injectionEvidence: raw.injection_evidence ?? null,
    threatCategory: raw.threat_category ?? null,
    threatScore: raw.threat_score !== null && raw.threat_score !== undefined ? Number(raw.threat_score) : 0,
    defenseLayers: Array.isArray(raw.defense_layers) ? raw.defense_layers : [],
    criteriaResults: Array.isArray(raw.criteria_results) ? raw.criteria_results : [],
    initialContentHash: raw.initial_content_hash ?? null,
    initialWordCount: raw.initial_word_count ?? null,
    recheckContentHash: raw.recheck_content_hash ?? null,
    contentSimilarity:
      raw.content_similarity !== null && raw.content_similarity !== undefined
        ? Number(raw.content_similarity)
        : null,
    cloakingDetected: Boolean(raw.cloaking_detected),
    auditHash: raw.audit_hash ?? null,
    appealReason: raw.appeal_reason ?? null,
    appealStatus: raw.appeal_status ?? null,
    stage1Passed: Boolean(raw.stage1_passed),
    stage2Summary: raw.stage2_summary ?? null,
    evidenceQuotes: Array.isArray(raw.evidence_quotes) ? raw.evidence_quotes : [],
    audioBase64: raw.audio_base64 ?? null,
    tranche1Tx: raw.tranche1_tx ?? null,
    tranche2Tx: raw.tranche2_tx ?? null,
    recheckAvailableAt: raw.recheck_available_at ?? null,
    createdAt: raw.created_at,
  };
}

function deriveEscrowStatus(bountyStatus: string, latestSub?: SubmissionRecord): EscrowStatus {
  if (bountyStatus === 'completed' || latestSub?.status === 'completed') return 'completed';
  if (
    bountyStatus === 'tranche1_paid' ||
    latestSub?.status === 'tranche1_paid' ||
    latestSub?.status === 'rechecking'
  ) {
    return 'persistence_check';
  }
  if (latestSub?.status === 'blocked_injection') return 'disputed';
  if (latestSub?.status === 'rejected') return 'failed';
  if (latestSub) return 'submitted';
  return 'locked';
}

export function computeSubmissionScore(sub: SubmissionRecord): number {
  if (sub.status === 'blocked_injection' || sub.injectionDetected) {
    return Math.max(0, 100 - (sub.threatScore || 90));
  }
  if (sub.criteriaResults.length > 0) {
    const passed = sub.criteriaResults.filter((c) => c.satisfied).length;
    return Math.round((passed / sub.criteriaResults.length) * 100);
  }
  return sub.stage1Passed ? 100 : 0;
}

export function mapSubmissionToVerdict(sub: SubmissionRecord, bountyTitle: string): Verdict {
  const decision: VerdictDecision =
    sub.status === 'blocked_injection' || sub.injectionDetected
      ? 'held'
      : sub.status === 'tranche1_paid' || sub.status === 'completed' || sub.status === 'rechecking'
        ? 'approved'
        : 'rejected';

  const confidenceScore = computeSubmissionScore(sub);

  const summary =
    sub.stage2Summary ||
    (decision === 'approved'
      ? '5-layer security guard & quarantined rubric checks passed.'
      : 'Deliverable failed verification checks.');

  const checks: VerificationCheckItem[] = [
    {
      id: `${sub.id}_live`,
      name: 'Live Firecrawl Scrape & Anti-Cloaking',
      category: 'liveness',
      status: sub.cloakingDetected ? 'failed' : sub.deliverableUrl ? 'passed' : 'failed',
      detail: sub.cloakingDetected
        ? 'Cloaking detected: browser vs crawler responses diverged'
        : `Fetched ${sub.deliverableUrl} (${sub.initialWordCount ?? '—'} words)`,
    },
    {
      id: `${sub.id}_guard`,
      name: '5-Layer Anti-Prompt-Injection Defense',
      category: 'security',
      status: sub.injectionDetected ? 'failed' : 'passed',
      detail: sub.injectionDetected
        ? `${sub.threatCategory || 'INJECTION'} (Score ${sub.threatScore ?? 90}/100): ${sub.injectionEvidence || 'Blocked'}`
        : 'All 5 deterministic pre-LLM defense layers passed',
    },
    {
      id: `${sub.id}_keywords`,
      name: 'Deterministic Keyword Match',
      category: 'content',
      status: sub.stage1Passed ? 'passed' : 'failed',
      detail: sub.stage1Passed
        ? 'All required keywords verified in visible text'
        : 'Missing one or more required keywords',
    },
    {
      id: `${sub.id}_llm`,
      name: 'Quarantined Fact-Checker + Policy Engine',
      category: 'authenticity',
      status: decision === 'approved' ? 'passed' : sub.injectionDetected ? 'warning' : 'failed',
      detail: summary,
    },
  ];

  return {
    id: sub.id,
    escrowId: sub.bountyId,
    escrowTitle: bountyTitle,
    decision,
    confidenceScore,
    failClosedTriggered: decision !== 'approved',
    summary,
    reasoning: summary,
    transcript: summary,
    audioUrl: sub.audioBase64 ?? null,
    checks,
    injectionFlag: {
      detected: sub.injectionDetected,
      severity: sub.injectionDetected ? 'critical' : 'none',
      patternMatched: sub.injectionEvidence ?? undefined,
      snippet: sub.injectionEvidence ?? undefined,
      actionTaken: sub.injectionDetected
        ? `Fail-closed enforced (${sub.threatCategory || 'SECURITY_BLOCK'}): 0 SOL released.`
        : 'Clean payload — proceeded to quarantined policy engine.',
    },
    threatCategory: sub.threatCategory,
    threatScore: sub.threatScore,
    defenseLayers: sub.defenseLayers,
    criteriaResults: sub.criteriaResults,
    cloakingDetected: sub.cloakingDetected,
    auditHash: sub.auditHash,
    evidenceQuotes: sub.evidenceQuotes,
    createdAt: sub.createdAt,
    modelVersion: '5-Layer Guard + Gemini + Policy Engine',
  };
}

export function mapBackendBountyToEscrow(raw: BackendBounty, index = 0): Escrow {
  const submissions = (raw.submissions ?? [])
    .map(mapSubmissionRecord)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const latest = submissions[0];
  const amount = Number(raw.reward_sol) || 0;
  const half = Number((amount / 2).toFixed(4));
  const status = deriveEscrowStatus(raw.status, latest);

  const releasedAmount =
    status === 'completed' ? amount : status === 'persistence_check' ? half : 0;
  const lockedAmount = Math.max(0, Number((amount - releasedAmount).toFixed(4)));

  const deliverable: Deliverable | null = latest
    ? {
        id: latest.id,
        escrowId: raw.id,
        submittedBy: latest.workerWallet,
        submittedAt: latest.createdAt,
        type: 'url',
        liveUrl: latest.deliverableUrl,
        notes: latest.stage2Summary || 'Submitted live URL for AI Referee verification.',
        extractedQuotes: latest.evidenceQuotes,
        httpStatus: 200,
      }
    : null;

  const verdict = latest ? mapSubmissionToVerdict(latest, raw.title) : null;

  const milestones: Milestone[] = [
    {
      id: `${raw.id}_ms1`,
      title: '5-Layer Guard + Quarantined Rubric (Tranche 1 · 50%)',
      description: 'Firecrawl scrape + Anti-Cloaking + Policy Engine + SPL Memo',
      amount: half,
      percentage: 50,
      status:
        latest?.tranche1Tx || status === 'completed'
          ? 'released'
          : status === 'failed' || status === 'disputed'
            ? 'failed'
            : 'pending',
      dueDate: raw.created_at.slice(0, 10),
    },
    {
      id: `${raw.id}_ms2`,
      title: 'Fingerprint & Persistence Re-Check (Tranche 2 · 50%)',
      description: 'Fresh live scrape + SHA-256 similarity check + Atomic Double-Spend Lock',
      amount: half,
      percentage: 50,
      status:
        status === 'completed'
          ? 'released'
          : status === 'persistence_check'
            ? 'verified'
            : 'pending',
      dueDate: (latest?.recheckAvailableAt || raw.created_at).slice(0, 10),
    },
  ];

  const themes = ['blue', 'amber', 'rose', 'emerald'] as const;
  const sparkline: number[] = [];

  const windowSec = Number(raw.persistence_window_seconds) || 15;

  return {
    id: raw.id,
    code: `SOL-${raw.id.slice(0, 4).toUpperCase()}`,
    title: raw.title,
    description: raw.description,
    clientName: truncateAddress(raw.client_wallet),
    clientWallet: raw.client_wallet,
    freelancerName: latest ? truncateAddress(latest.workerWallet) : 'Open Bounty',
    freelancerWallet: latest?.workerWallet || '',
    amount,
    currency: 'SOL',
    status,
    releaseSplitFirst: 50,
    releaseSplitSecond: 50,
    releasedAmount,
    lockedAmount,
    persistencePeriodHours: Number((windowSec / 3600).toFixed(4)),
    persistenceWindowSeconds: windowSec,
    verificationMethod: 'url',
    verificationTarget: latest?.deliverableUrl || '',
    requiredKeywords: Array.isArray(raw.required_keywords) ? raw.required_keywords : [],
    acceptanceCriteria: Array.isArray(raw.acceptance_criteria) ? raw.acceptance_criteria : [],
    fundingTx: raw.funding_tx ?? null,
    milestones,
    submissions,
    deliverable,
    verdict,
    sparkline,
    deltaPercent:
      status === 'completed'
        ? 100
        : status === 'persistence_check'
          ? 50
          : status === 'failed' || status === 'disputed'
            ? -100
            : 0,
    createdAt: raw.created_at,
    updatedAt: latest?.createdAt || raw.created_at,
    tranche1Tx: latest?.tranche1Tx ?? null,
    tranche2Tx: latest?.tranche2Tx ?? null,
    recheckAvailableAt: latest?.recheckAvailableAt ?? null,
    cardTheme: themes[index % themes.length],
  };
}

export function mapCreateEscrowToBackend(input: CreateEscrowInput) {
  return {
    title: input.title,
    description: input.description,
    required_keywords: input.requiredKeywords,
    acceptance_criteria: input.acceptanceCriteria ?? [],
    reward_sol: input.rewardSol,
    client_wallet: input.clientWallet,
    funding_tx: input.fundingTx || undefined,
    persistence_window_seconds: input.persistenceWindowSeconds || 15,
  };
}

export function derivePersistenceChecks(escrows: Escrow[]): PersistenceCheck[] {
  const checks: PersistenceCheck[] = [];
  for (const escrow of escrows) {
    for (const sub of escrow.submissions) {
      if (
        sub.status === 'tranche1_paid' ||
        sub.status === 'completed' ||
        sub.status === 'rechecking'
      ) {
        const isPassed = sub.status === 'completed';
        checks.push({
          id: sub.id,
          escrowId: escrow.id,
          escrowTitle: escrow.title,
          deliverableUrl: sub.deliverableUrl,
          freelancerWallet: sub.workerWallet,
          lockedTranche2Amount: isPassed ? 0 : Number((escrow.amount / 2).toFixed(4)),
          currency: 'SOL',
          uptimePercent: sub.contentSimilarity ?? 100,
          checksCompleted: isPassed ? 2 : 1,
          checksTotal: 2,
          intervalLabel: isPassed ? 'Completed (Devnet)' : `${escrow.persistenceWindowSeconds}s SLA Window`,
          nextCheckAt: sub.recheckAvailableAt || sub.createdAt,
          endsAt: sub.recheckAvailableAt || sub.createdAt,
          status: isPassed ? 'passed' : 'monitoring',
          tranche1Tx: sub.tranche1Tx,
          tranche2Tx: sub.tranche2Tx,
          initialContentHash: sub.initialContentHash,
          recheckContentHash: sub.recheckContentHash,
          contentSimilarity: sub.contentSimilarity,
          cloakingDetected: sub.cloakingDetected,
          auditHash: sub.auditHash,
          history: [
            {
              timestamp: 'Initial Verify',
              uptimePercent: 100,
              responseMs: 0,
              status: 'up',
              contentHashMatch: true,
            },
            ...(isPassed
              ? [
                  {
                    timestamp: 'Re-Check Pass',
                    uptimePercent: sub.contentSimilarity ?? 100,
                    responseMs: 0,
                    status: 'up' as const,
                    contentHashMatch:
                      !sub.recheckContentHash ||
                      sub.recheckContentHash === sub.initialContentHash ||
                      (sub.contentSimilarity ?? 100) >= 70,
                  },
                ]
              : []),
          ],
        });
      }
    }
  }
  return checks;
}

export function deriveDisputes(escrows: Escrow[]): Dispute[] {
  const disputes: Dispute[] = [];
  for (const escrow of escrows) {
    for (const sub of escrow.submissions) {
      if (sub.injectionDetected || sub.status === 'rejected' || sub.status === 'blocked_injection') {
        const isInjection = sub.status === 'blocked_injection' || sub.injectionDetected;
        disputes.push({
          id: `dsp_${sub.id}`,
          submissionId: sub.id,
          escrowId: escrow.id,
          escrowTitle: escrow.title,
          amountAtStake: escrow.amount,
          currency: 'SOL',
          openedBy: 'freelancer',
          reason: isInjection
            ? `Payout frozen (${sub.threatCategory || 'INJECTION'} · Threat Score ${sub.threatScore ?? 90}/100).`
            : 'Submission rejected on acceptance criteria or keywords.',
          refereeReasoning:
            sub.stage2Summary ||
            sub.injectionEvidence ||
            'Fail-closed policy kept 100% of Solana funds locked.',
          status: isInjection ? 'under_review' : sub.appealStatus === 'resolved' ? 'resolved_freelancer' : 'open',
          canAppeal: !isInjection && sub.status === 'rejected',
          injectionBlocked: isInjection,
          appealReason: sub.appealReason,
          appealStatus: sub.appealStatus,
          criteriaResults: sub.criteriaResults,
          defenseLayers: sub.defenseLayers,
          humanEscalationRequested: false,
          createdAt: sub.createdAt,
          updatedAt: sub.createdAt,
          thread: [
            {
              id: `msg_${sub.id}`,
              senderName: 'GhostProof AI Referee',
              senderRole: 'referee',
              message:
                sub.stage2Summary ||
                sub.injectionEvidence ||
                'Submission did not satisfy acceptance criteria.',
              attachmentUrl: sub.deliverableUrl,
              timestamp: sub.createdAt,
            },
            ...(sub.appealReason
              ? [
                  {
                    id: `msg_appeal_${sub.id}`,
                    senderName: truncateAddress(sub.workerWallet),
                    senderRole: 'freelancer' as const,
                    message: `Appeal submitted: ${sub.appealReason}`,
                    timestamp: sub.createdAt,
                  },
                ]
              : []),
          ],
        });
      }
    }
  }
  return disputes;
}

export function deriveNotifications(escrows: Escrow[]): NotificationItem[] {
  const items: NotificationItem[] = [];
  for (const escrow of escrows) {
    for (const sub of escrow.submissions) {
      items.push({
        id: `not_${sub.id}`,
        title: sub.injectionDetected
          ? `Blocked ${sub.threatCategory || 'Prompt Injection'} on ${escrow.code}`
          : sub.status === 'completed'
            ? `Escrow Settled (${escrow.amount} SOL)`
            : sub.status === 'tranche1_paid'
              ? `Tranche 1 Released on Solana Devnet`
              : `Verification Rejected (${escrow.code})`,
        message: sub.stage2Summary || `Submission for ${escrow.title} (${sub.deliverableUrl})`,
        category: sub.injectionDetected
          ? 'security'
          : sub.status === 'tranche1_paid' || sub.status === 'completed'
            ? 'payout'
            : 'verdict',
        read: false,
        escrowId: escrow.id,
        createdAt: sub.createdAt,
      });
    }
  }
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
