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

export type CurrencyCode = 'USDC' | 'USDT' | 'SOL' | 'ETH' | 'EURC';

export type VerificationMethod = 'url' | 'repo' | 'file' | 'api';

export type VerdictDecision = 'approved' | 'rejected' | 'held';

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
  screenshotPreview?: string;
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
  confidenceScore: number; // 0 - 100
  failClosedTriggered: boolean;
  summary: string;
  reasoning: string;
  transcript: string;
  audioUrl?: string | null;
  checks: VerificationCheckItem[];
  injectionFlag: InjectionFlag;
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
  history: PersistenceSample[];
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
  freelancerEmail?: string;
  amount: number;
  currency: CurrencyCode;
  usdEquivalent: number;
  status: EscrowStatus;
  releaseSplitFirst: number; // e.g. 50 (%)
  releaseSplitSecond: number; // e.g. 50 (%)
  releasedAmount: number;
  lockedAmount: number;
  persistencePeriodHours: number;
  verificationMethod: VerificationMethod;
  verificationTarget: string;
  requiredKeywords: string[];
  milestones: Milestone[];
  deliverable?: Deliverable | null;
  verdict?: Verdict | null;
  sparkline: number[];
  deltaPercent: number;
  createdAt: string;
  updatedAt: string;
  tranche1Tx?: string | null;
  tranche2Tx?: string | null;
  cardTheme?: 'blue' | 'amber' | 'rose' | 'emerald';
}

export interface Transaction {
  id: string;
  hash: string;
  escrowId?: string;
  escrowTitle?: string;
  type: 'deposit' | 'lock' | 'tranche_1' | 'tranche_2' | 'withdraw' | 'cross_border' | 'refund';
  amount: number;
  currency: CurrencyCode;
  usdValue: number;
  feeUsd: number;
  fromAddress: string;
  toAddress: string;
  destinationCountry?: string;
  settlementTimeSec: number;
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
  escrowId: string;
  escrowTitle: string;
  amountAtStake: number;
  currency: CurrencyCode;
  openedBy: UserRole;
  reason: string;
  refereeReasoning: string;
  status: 'open' | 'under_review' | 'escalated_human' | 'resolved_client' | 'resolved_freelancer';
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

export interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string;
  scopes: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  walletAddress: string;
  country: string;
  language: 'en' | 'es' | 'fr' | 'de';
  voiceSettings: VoiceSettings;
  notificationPrefs: {
    verdicts: boolean;
    payouts: boolean;
    persistenceAlerts: boolean;
    securityFlags: boolean;
    emailDigest: boolean;
  };
  apiKeys: ApiKeyItem[];
}

export interface WalletBalance {
  currency: CurrencyCode;
  name: string;
  balance: number;
  usdValue: number;
  lockedInEscrow: number;
  available: number;
  deltaPercent: number;
  accentColor: string;
  sparkline: number[];
}

export interface CreateEscrowInput {
  title: string;
  description: string;
  counterpartyWallet: string;
  counterpartyEmail?: string;
  amount: number;
  currency: CurrencyCode;
  releaseSplitFirst: number;
  persistencePeriodHours: number;
  verificationMethod: VerificationMethod;
  verificationTarget: string;
  requiredKeywords: string[];
  milestones: Array<{
    title: string;
    description: string;
    percentage: number;
    dueDate: string;
  }>;
}

export interface SubmitDeliverableInput {
  escrowId: string;
  type: VerificationMethod;
  liveUrl?: string;
  repoUrl?: string;
  apiEndpoint?: string;
  fileNames?: string[];
  notes: string;
}
