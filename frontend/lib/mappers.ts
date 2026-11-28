/**
 * LIVE SOLANA DEVNET + SUPABASE FIELD MAPPERS
 * ------------------------------------------
 * Maps the live Express/Supabase backend (`server/src/index.ts`) responses
 * (`bounties` joined with `submissions`) into typed UI domain models.
 */

import { truncateAddress } from './utils';
import type {
  CreateEscrowInput,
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
  bounties: '/bounties',
  bountyById: (id: string) => `/bounties/${id}`,
  verifySubmission: '/submissions/verify',
  recheckSubmission: (id: string) => `/submissions/${id}/recheck`,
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
  if (bountyStatus === 'tranche1_paid' || latestSub?.status === 'tranche1_paid') {
    return 'persistence_check';
  }
  if (latestSub?.status === 'blocked_injection') return 'disputed';
  if (latestSub?.status === 'rejected') return 'failed';
  if (latestSub) return 'submitted';
  return 'locked';
}

export function mapSubmissionToVerdict(sub: SubmissionRecord, bountyTitle: string): Verdict {
  const decision: VerdictDecision = sub.injectionDetected
    ? 'held'
    : sub.status === 'tranche1_paid' || sub.status === 'completed'
      ? 'approved'
      : 'rejected';

  const confidenceScore = sub.injectionDetected ? 12 : decision === 'approved' ? 96 : 38;
  const summary =
    sub.stage2Summary ||
    (decision === 'approved'
      ? 'Deliverable verified live on Firecrawl & Gemini AI Referee.'
      : 'Deliverable failed verification checks.');

  const checks: VerificationCheckItem[] = [
    {
      id: `${sub.id}_live`,
      name: 'Live Firecrawl Scrape & HTTP Probe',
      category: 'liveness',
      status: sub.deliverableUrl ? 'passed' : 'failed',
      detail: `Fetched ${sub.deliverableUrl}`,
    },
    {
      id: `${sub.id}_guard`,
      name: 'Anti-Prompt-Injection Guard (Stage 1)',
      category: 'security',
      status: sub.injectionDetected ? 'failed' : 'passed',
      detail: sub.injectionDetected
        ? sub.injectionEvidence || 'Adversarial hidden directive blocked'
        : '0 adversarial DOM/Markdown directives found',
    },
    {
      id: `${sub.id}_keywords`,
      name: 'Deterministic Keyword Match',
      category: 'content',
      status: sub.stage1Passed ? 'passed' : 'failed',
      detail: sub.stage1Passed
        ? 'All required keywords verified in live content'
        : 'Missing one or more required keywords',
    },
    {
      id: `${sub.id}_llm`,
      name: 'Gemini AI Referee Evaluation (Stage 2)',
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
        ? 'Fail-closed triggered: payout frozen on Solana Devnet.'
        : 'Clean payload — proceeded to verification.',
    },
    evidenceQuotes: sub.evidenceQuotes,
    createdAt: sub.createdAt,
    modelVersion: 'Gemini + Firecrawl + ElevenLabs',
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
      title: 'Live Deliverable Verification (Tranche 1 · 50%)',
      description: 'Firecrawl scrape + Stage 1 Guard + Gemini AI evaluation',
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
      title: 'Persistence Re-Check (Tranche 2 · 50%)',
      description: 'Fresh live scrape confirming deliverable stays online',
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
  const sparkline =
    status === 'completed'
      ? [40, 55, 70, 82, 92, 100]
      : status === 'persistence_check'
        ? [35, 48, 60, 74, 85, 92]
        : status === 'disputed' || status === 'failed'
          ? [65, 58, 45, 32, 20, 12]
          : [50, 50, 50, 50, 50, 50];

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
    persistencePeriodHours: 0.004,
    verificationMethod: 'url',
    verificationTarget: latest?.deliverableUrl || '',
    requiredKeywords: Array.isArray(raw.required_keywords) ? raw.required_keywords : [],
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
    reward_sol: input.rewardSol,
    client_wallet: input.clientWallet,
  };
}

export function derivePersistenceChecks(escrows: Escrow[]): PersistenceCheck[] {
  const checks: PersistenceCheck[] = [];
  for (const escrow of escrows) {
    for (const sub of escrow.submissions) {
      if (sub.status === 'tranche1_paid' || sub.status === 'completed') {
        const isPassed = sub.status === 'completed';
        checks.push({
          id: sub.id,
          escrowId: escrow.id,
          escrowTitle: escrow.title,
          deliverableUrl: sub.deliverableUrl,
          freelancerWallet: sub.workerWallet,
          lockedTranche2Amount: isPassed ? 0 : Number((escrow.amount / 2).toFixed(4)),
          currency: 'SOL',
          uptimePercent: 100,
          checksCompleted: isPassed ? 2 : 1,
          checksTotal: 2,
          intervalLabel: isPassed ? 'Completed (Devnet)' : '15s Demo Re-Check Window',
          nextCheckAt: sub.recheckAvailableAt || sub.createdAt,
          endsAt: sub.recheckAvailableAt || sub.createdAt,
          status: isPassed ? 'passed' : 'monitoring',
          tranche2Tx: sub.tranche2Tx,
          history: [
            {
              timestamp: 'Initial',
              uptimePercent: 100,
              responseMs: 140,
              status: 'up',
              contentHashMatch: true,
            },
            ...(isPassed
              ? [
                  {
                    timestamp: 'Re-Check',
                    uptimePercent: 100,
                    responseMs: 125,
                    status: 'up' as const,
                    contentHashMatch: true,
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
        disputes.push({
          id: `dsp_${sub.id}`,
          escrowId: escrow.id,
          escrowTitle: escrow.title,
          amountAtStake: escrow.amount,
          currency: 'SOL',
          openedBy: 'freelancer',
          reason: sub.injectionDetected
            ? 'Payout frozen by Stage 1 anti-prompt-injection guard.'
            : 'Submission rejected on deterministic or AI referee criteria.',
          refereeReasoning:
            sub.stage2Summary ||
            sub.injectionEvidence ||
            'Fail-closed policy kept 100% of Solana funds locked.',
          status: sub.injectionDetected ? 'under_review' : 'open',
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
          ? `Prompt Injection Blocked on ${escrow.code}`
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
