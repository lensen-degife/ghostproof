import type { SupportedLanguage } from '@/lib/i18n';

export type UserRole = 'client' | 'freelancer';

export type EscrowStatus =
  | 'draft'
  | 'locked'
  | 'submitted'
  | 'verifying'
  | 'partially_released'
  | 'persistence_check'
  | 'completed'
  | 'disputed'
  | 'failed';

export type CurrencyCode = 'SOL' | 'USDC';

export type VerificationMethod = 'url' | 'repo' | 'file' | 'api';

export type VerdictDecision = 'approved' | 'rejected' | 'held';

export interface DefenseLayerResult {
  layer: string;
  status: 'pass' | 'blocked';
  detail: string;
}

export interface CriterionResult {
  criterion: string;
  satisfied: boolean;
  quote: string;
  fixHint: string;
}

export interface EscrowVaultInfo {
  vaultAddress: string | null;
  solBalance: number | null;
  vaultBalanceSol?: number | null;
  solUsd: number;
  usdEtb?: number;
  etbPerUsd: number;
  priceSource?: 'live' | 'fallback';
  fetchedAt?: number;
  network: string;
}

export interface ProofVerificationResult {
  verifiedOnChain: boolean;
  expectedHash: string;
  expectedShortHash?: string;
  onChainMemo: string | null;
  slot: number | null;
  explorerUrl: string;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  percentage: number;
  status: 'pending' | 'submitted' | 'verified' | 'released' | 'failed';
  dueDate: string;
}

export interface Deliverable {
  id: string;
  escrowId: string;
  submittedBy: string;
  submittedAt: string;
  type: VerificationMethod;
  liveUrl?: string;
  repoUrl?: string;
  apiEndpoint?: string;
  fileNames?: string[];
  notes: string;
  extractedQuotes: string[];
  httpStatus?: number;
  responseLatencyMs?: number;
}

export interface VerificationCheckItem {
  id: string;
  name: string;
  category: 'liveness' | 'content' | 'authenticity' | 'security';
  status: 'passed' | 'failed' | 'warning' | 'running' | 'pending';
  detail: string;
  latencyMs?: number;
}

export interface InjectionFlag {
  detected: boolean;
  severity: 'none' | 'low' | 'high' | 'critical';
  patternMatched?: string;
  snippet?: string;
  actionTaken: string;
}

export interface Verdict {
  id: string;
  escrowId: string;
  escrowTitle: string;
  decision: VerdictDecision;
  confidenceScore: number;
  failClosedTriggered: boolean;
  summary: string;
  reasoning: string;
  transcript: string;
  audioUrl?: string | null;
  checks: VerificationCheckItem[];
  injectionFlag: InjectionFlag;
  threatCategory?: string | null;
  threatScore?: number;
  defenseLayers: DefenseLayerResult[];
  criteriaResults: CriterionResult[];
  cloakingDetected?: boolean;
  auditHash?: string | null;
  evidenceQuotes: string[];
  createdAt: string;
  modelVersion: string;
}

export interface PersistenceSample {
  timestamp: string;
  uptimePercent: number;
  responseMs: number;
  status: 'up' | 'degraded' | 'down';
  contentHashMatch: boolean;
}

export interface PersistenceCheck {
  id: string;
  escrowId: string;
  escrowTitle: string;
  deliverableUrl: string;
  freelancerWallet: string;
  lockedTranche2Amount: number;
  currency: CurrencyCode;
  uptimePercent: number;
  checksCompleted: number;
  checksTotal: number;
  intervalLabel: string;
  nextCheckAt: string;
  endsAt: string;
  status: 'monitoring' | 'passed' | 'degraded' | 'failed_locked';
  tranche1Tx?: string | null;
  tranche2Tx?: string | null;
  initialContentHash?: string | null;
  recheckContentHash?: string | null;
  contentSimilarity?: number | null;
  cloakingDetected?: boolean;
  auditHash?: string | null;
  history: PersistenceSample[];
}

export interface SubmissionRecord {
  id: string;
  bountyId: string;
  workerWallet: string;
  deliverableUrl: string;
  status: string;
  injectionDetected: boolean;
  injectionEvidence?: string | null;
  threatCategory?: string | null;
  threatScore?: number;
  defenseLayers: DefenseLayerResult[];
  criteriaResults: CriterionResult[];
  initialContentHash?: string | null;
  initialWordCount?: number | null;
  recheckContentHash?: string | null;
  contentSimilarity?: number | null;
  cloakingDetected?: boolean;
  auditHash?: string | null;
  appealReason?: string | null;
  appealStatus?: string | null;
  stage1Passed: boolean;
  stage2Summary?: string | null;
  evidenceQuotes: string[];
  audioBase64?: string | null;
  tranche1Tx?: string | null;
  tranche2Tx?: string | null;
  recheckAvailableAt?: string | null;
  createdAt: string;
}

export interface Escrow {
  id: string;
  code: string;
  title: string;
  description: string;
  clientName: string;
  clientWallet: string;
  freelancerName: string;
  freelancerWallet: string;
  amount: number;
  currency: CurrencyCode;
  status: EscrowStatus;
  releaseSplitFirst: number;
  releaseSplitSecond: number;
  releasedAmount: number;
  lockedAmount: number;
  persistencePeriodHours: number;
  persistenceWindowSeconds: number;
  verificationMethod: VerificationMethod;
  verificationTarget: string;
  requiredKeywords: string[];
  acceptanceCriteria: string[];
  fundingTx?: string | null;
  milestones: Milestone[];
  submissions: SubmissionRecord[];
  deliverable?: Deliverable | null;
  verdict?: Verdict | null;
  sparkline: number[];
  deltaPercent: number;
  createdAt: string;
  updatedAt: string;
  tranche1Tx?: string | null;
  tranche2Tx?: string | null;
  recheckAvailableAt?: string | null;
  cardTheme?: 'blue' | 'amber' | 'rose' | 'emerald';
}

export interface Transaction {
  id: string;
  submissionId?: string;
  hash: string;
  escrowId?: string;
  escrowTitle?: string;
  type: 'lock' | 'tranche_1' | 'tranche_2';
  amount: number;
  currency: CurrencyCode;
  fromAddress: string;
  toAddress: string;
  network: string;
  status: 'confirmed' | 'pending' | 'failed';
  createdAt: string;
  explorerUrl: string;
}

export interface DisputeMessage {
  id: string;
  senderName: string;
  senderRole: UserRole | 'referee' | 'arbitrator';
  message: string;
  attachmentUrl?: string;
  timestamp: string;
}

export interface Dispute {
  id: string;
  submissionId: string;
  escrowId: string;
  escrowTitle: string;
  amountAtStake: number;
  currency: CurrencyCode;
  openedBy: UserRole;
  reason: string;
  refereeReasoning: string;
  status: 'open' | 'under_review' | 'escalated_human' | 'resolved_client' | 'resolved_freelancer';
  canAppeal: boolean;
  injectionBlocked: boolean;
  appealReason?: string | null;
  appealStatus?: string | null;
  criteriaResults: CriterionResult[];
  defenseLayers: DefenseLayerResult[];
  humanEscalationRequested: boolean;
  createdAt: string;
  updatedAt: string;
  thread: DisputeMessage[];
}

export interface AuditEvent {
  id: string;
  escrowId: string;
  escrowTitle: string;
  actor: 'AI Referee' | 'Client' | 'Freelancer' | 'Persistence Daemon' | 'Escrow Contract';
  action: string;
  outcome: 'verified' | 'locked' | 'blocked' | 'released' | 'flagged' | 'info';
  detail: string;
  transcript: string;
  audioUrl?: string | null;
  txHash?: string;
  confidence?: number;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'verdict' | 'payout' | 'persistence' | 'security' | 'dispute';
  read: boolean;
  escrowId?: string;
  createdAt: string;
}

export interface VoiceSettings {
  enabled: boolean;
  voiceId: string;
  voiceLabel: string;
  speed: number;
  autoPlayVerdicts: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  walletAddress: string;
  country: string;
  language: SupportedLanguage;
  voiceSettings: VoiceSettings;
  notificationPrefs: {
    verdicts: boolean;
    payouts: boolean;
    persistenceAlerts: boolean;
    securityFlags: boolean;
    emailDigest: boolean;
  };
}

export interface CreateEscrowInput {
  title: string;
  description: string;
  clientWallet: string;
  rewardSol: number;
  requiredKeywords: string[];
  acceptanceCriteria?: string[];
  fundingTx?: string;
  persistenceWindowSeconds?: number;
}

export interface SubmitDeliverableInput {
  bountyId: string;
  workerWallet: string;
  deliverableUrl: string;
  notes?: string;
}
