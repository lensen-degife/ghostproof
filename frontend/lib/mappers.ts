/**
 * CENTRAL BACKEND FIELD & ENDPOINT MAPPING FILE
 * ---------------------------------------------
 * All backend JSON field names live in this single file so you can adapt
 * Ghost-Proof's frontend to your real backend routes/schema in minutes.
 *
 * For reference, the existing Express + Supabase server in `../server/src/index.ts`
 * exposes `/api/bounties`, `/api/submissions/verify`, and `/api/submissions/:id/recheck`
 * with snake_case fields (`reward_sol`, `client_wallet`, `worker_wallet`, `deliverable_url`,
 * `stage1_passed`, `stage2_summary`, `audio_base64`, `tranche1_tx`, `tranche2_tx`).
 * Update the FIELD_MAP and mapper functions below to match your live endpoints.
 */

import type {
  AuditEvent,
  CreateEscrowInput,
  CurrencyCode,
  Deliverable,
  Dispute,
  Escrow,
  EscrowStatus,
  PersistenceCheck,
  SubmitDeliverableInput,
  Transaction,
  User,
  Verdict,
  VerdictDecision,
} from '@/types';

/**
 * Placeholder API endpoints mapped in `/lib/api.ts`.
 * Replace any path here to match your backend routes.
 */
export const API_ENDPOINTS = {
  escrows: '/escrows',
  escrowById: (id: string) => `/escrows/${id}`,
  lockEscrow: (id: string) => `/escrows/${id}/lock`,
  submitDeliverable: (id: string) => `/escrows/${id}/submit`,
  verdictByEscrow: (id: string) => `/escrows/${id}/verdict`,
  runVerification: (id: string) => `/escrows/${id}/verify`,
  releaseEscrow: (id: string) => `/escrows/${id}/release`,
  persistence: '/persistence',
  recheckPersistence: (id: string) => `/persistence/${id}/recheck`,
  transactions: '/transactions',
  transfer: '/transactions/transfer',
  disputes: '/disputes',
  escalateDispute: (id: string) => `/disputes/${id}/escalate`,
  audit: '/audit',
  notifications: '/notifications',
  markNotificationsRead: '/notifications/read',
  userMe: '/user/me',
  userSettings: '/user/settings',
} as const;

/**
 * Dictionary of expected backend field names -> UI domain field names.
 */
export const FIELD_MAP = {
  escrow: {
    id: 'id',
    code: 'code',
    title: 'title',
    description: 'description',
    clientName: 'client_name',
    clientWallet: 'client_wallet',
    freelancerName: 'freelancer_name',
    freelancerWallet: 'freelancer_wallet',
    freelancerEmail: 'freelancer_email',
    amount: 'amount',
    currency: 'currency',
    usdEquivalent: 'usd_equivalent',
    status: 'status',
    releaseSplitFirst: 'release_split_first',
    releaseSplitSecond: 'release_split_second',
    releasedAmount: 'released_amount',
    lockedAmount: 'locked_amount',
    persistencePeriodHours: 'persistence_period_hours',
    verificationMethod: 'verification_method',
    verificationTarget: 'verification_target',
    requiredKeywords: 'required_keywords',
    tranche1Tx: 'tranche1_tx',
    tranche2Tx: 'tranche2_tx',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  verdict: {
    id: 'id',
    escrowId: 'escrow_id',
    decision: 'decision',
    confidenceScore: 'confidence_score',
    failClosedTriggered: 'fail_closed_triggered',
    summary: 'stage2_summary',
    reasoning: 'reasoning',
    transcript: 'transcript',
    audioUrl: 'audio_base64',
    evidenceQuotes: 'evidence_quotes',
    injectionDetected: 'injection_detected',
    injectionEvidence: 'injection_evidence',
    createdAt: 'created_at',
  },
} as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawRecord = Record<string, any>;

function mapBackendStatus(rawStatus: string | undefined): EscrowStatus {
  switch (rawStatus) {
    case 'draft':
    case 'locked':
    case 'submitted':
    case 'verifying':
    case 'partially_released':
    case 'persistence_check':
    case 'completed':
    case 'disputed':
    case 'failed':
      return rawStatus;
    case 'open':
      return 'locked';
    case 'tranche1_paid':
      return 'partially_released';
    case 'blocked_injection':
    case 'rejected':
      return 'failed';
    default:
      return 'locked';
  }
}

export function mapBackendDeliverable(raw: RawRecord): Deliverable {
  return {
    id: String(raw.id ?? ''),
    escrowId: String(raw.escrow_id ?? raw.bounty_id ?? ''),
    submittedBy: String(raw.worker_wallet ?? raw.submitted_by ?? ''),
    submittedAt: String(raw.created_at ?? raw.submitted_at ?? new Date().toISOString()),
    type: (raw.type ?? 'url') as Deliverable['type'],
    liveUrl: raw.deliverable_url ?? raw.live_url,
    repoUrl: raw.repo_url,
    apiEndpoint: raw.api_endpoint,
    fileNames: Array.isArray(raw.file_names) ? raw.file_names : undefined,
    notes: String(raw.notes ?? ''),
    extractedQuotes: Array.isArray(raw.evidence_quotes) ? raw.evidence_quotes : [],
    httpStatus: raw.http_status ?? 200,
    responseLatencyMs: raw.response_latency_ms ?? 180,
  };
}

export function mapBackendVerdict(raw: RawRecord): Verdict {
  const injectionDetected = Boolean(raw.injection_detected);
  const decision: VerdictDecision =
    raw.decision ??
    (injectionDetected
      ? 'held'
      : raw.status === 'tranche1_paid' || raw.status === 'completed'
        ? 'approved'
        : 'rejected');

  const summary = String(
    raw[FIELD_MAP.verdict.summary] ?? raw.summary ?? 'Automated AI referee verification completed.'
  );

  return {
    id: String(raw.id ?? `verd_${Date.now()}`),
    escrowId: String(raw.escrow_id ?? raw.bounty_id ?? ''),
    escrowTitle: String(raw.escrow_title ?? 'Escrow Deliverable'),
    decision,
    confidenceScore: Number(raw.confidence_score ?? (decision === 'approved' ? 96 : injectionDetected ? 12 : 42)),
    failClosedTriggered: Boolean(raw.fail_closed_triggered ?? (decision !== 'approved')),
    summary,
    reasoning: String(raw.reasoning ?? summary),
    transcript: String(raw.transcript ?? summary),
    audioUrl: raw.audio_url ?? raw.audio_base64 ?? null,
    checks: Array.isArray(raw.checks) ? raw.checks : [],
    injectionFlag: {
      detected: injectionDetected,
      severity: injectionDetected ? 'critical' : 'none',
      patternMatched: raw.injection_evidence ?? undefined,
      snippet: raw.injection_evidence ?? undefined,
      actionTaken: injectionDetected
        ? 'Fail-closed triggered: payout frozen and incident logged.'
        : 'No adversarial prompts or hidden DOM overrides detected.',
    },
    evidenceQuotes: Array.isArray(raw.evidence_quotes) ? raw.evidence_quotes : [],
    createdAt: String(raw.created_at ?? new Date().toISOString()),
    modelVersion: String(raw.model_version ?? 'GhostProof-Referee-v2'),
  };
}

export function mapBackendEscrow(raw: RawRecord): Escrow {
  const amount = Number(raw.amount ?? raw.reward_sol ?? 0);
  const currency = (raw.currency ?? (raw.reward_sol !== undefined ? 'SOL' : 'USDC')) as CurrencyCode;
  const split1 = Number(raw.release_split_first ?? 50);
  const split2 = Number(raw.release_split_second ?? 100 - split1);
  const status = mapBackendStatus(raw.status);
  const released =
    raw.released_amount !== undefined
      ? Number(raw.released_amount)
      : status === 'completed'
        ? amount
        : status === 'partially_released' || status === 'persistence_check'
          ? (amount * split1) / 100
          : 0;

  return {
    id: String(raw.id),
    code: String(raw.code ?? `GP-${String(raw.id).slice(0, 4).toUpperCase()}`),
    title: String(raw.title ?? 'Untitled Escrow'),
    description: String(raw.description ?? ''),
    clientName: String(raw.client_name ?? 'Client'),
    clientWallet: String(raw.client_wallet ?? ''),
    freelancerName: String(raw.freelancer_name ?? 'Freelancer'),
    freelancerWallet: String(raw.freelancer_wallet ?? raw.worker_wallet ?? ''),
    freelancerEmail: raw.freelancer_email,
    amount,
    currency,
    usdEquivalent: Number(raw.usd_equivalent ?? amount),
    status,
    releaseSplitFirst: split1,
    releaseSplitSecond: split2,
    releasedAmount: released,
    lockedAmount: Math.max(0, amount - released),
    persistencePeriodHours: Number(raw.persistence_period_hours ?? 72),
    verificationMethod: (raw.verification_method ?? 'url') as Escrow['verificationMethod'],
    verificationTarget: String(raw.verification_target ?? ''),
    requiredKeywords: Array.isArray(raw.required_keywords) ? raw.required_keywords : [],
    milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
    deliverable: raw.deliverable ? mapBackendDeliverable(raw.deliverable) : null,
    verdict: raw.verdict ? mapBackendVerdict(raw.verdict) : null,
    sparkline: Array.isArray(raw.sparkline) ? raw.sparkline : [42, 48, 51, 64, 72, 85],
    deltaPercent: Number(raw.delta_percent ?? 0),
    createdAt: String(raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? new Date().toISOString()),
    tranche1Tx: raw.tranche1_tx ?? null,
    tranche2Tx: raw.tranche2_tx ?? null,
    cardTheme: raw.card_theme ?? 'blue',
  };
}

export function mapCreateEscrowToBackend(input: CreateEscrowInput): RawRecord {
  return {
    title: input.title,
    description: input.description,
    freelancer_wallet: input.counterpartyWallet,
    freelancer_email: input.counterpartyEmail,
    amount: input.amount,
    currency: input.currency,
    release_split_first: input.releaseSplitFirst,
    release_split_second: 100 - input.releaseSplitFirst,
    persistence_period_hours: input.persistencePeriodHours,
    verification_method: input.verificationMethod,
    verification_target: input.verificationTarget,
    required_keywords: input.requiredKeywords,
    milestones: input.milestones,
  };
}

export function mapSubmitDeliverableToBackend(input: SubmitDeliverableInput): RawRecord {
  return {
    escrow_id: input.escrowId,
    type: input.type,
    deliverable_url: input.liveUrl,
    repo_url: input.repoUrl,
    api_endpoint: input.apiEndpoint,
    file_names: input.fileNames,
    notes: input.notes,
  };
}

export function mapBackendPersistence(raw: RawRecord): PersistenceCheck {
  return raw as PersistenceCheck;
}

export function mapBackendTransaction(raw: RawRecord): Transaction {
  return raw as Transaction;
}

export function mapBackendDispute(raw: RawRecord): Dispute {
  return raw as Dispute;
}

export function mapBackendAudit(raw: RawRecord): AuditEvent {
  return raw as AuditEvent;
}

export function mapBackendUser(raw: RawRecord): User {
  return raw as User;
}
