import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import {
  API_ENDPOINTS,
  deriveDisputes,
  deriveNotifications,
  derivePersistenceChecks,
  mapBackendBountyToEscrow,
  mapCreateEscrowToBackend,
  mapSubmissionRecord,
  type BackendAuditEvent,
  type BackendBounty,
  type BackendStats,
  type BackendSubmission,
  type BackendTransaction,
} from './mappers';
import type {
  AuditEvent,
  CreateEscrowInput,
  Dispute,
  Escrow,
  EscrowVaultInfo,
  NotificationItem,
  PersistenceCheck,
  ProofVerificationResult,
  SubmissionRecord,
  SubmitDeliverableInput,
  Transaction,
  User,
} from '@/types';

const RAW_API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
export const API_BASE_URL = RAW_API_URL.endsWith('/api') ? RAW_API_URL : `${RAW_API_URL}/api`;
export const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
export const SOLANA_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';

export function getCleanDemoUrl(): string {
  if (SERVER_ORIGIN.includes('localhost') || SERVER_ORIGIN.includes('127.0.0.1')) {
    return 'https://supabase.com/pricing';
  }
  return `${SERVER_ORIGIN}/demo/clean`;
}

export function getPoisonedDemoUrl(): string {
  return `${SERVER_ORIGIN}/demo/poisoned`;
}

export function getPoisonedUnicodeDemoUrl(): string {
  return `${SERVER_ORIGIN}/demo/poisoned-unicode`;
}

export function getPoisonedBase64DemoUrl(): string {
  return `${SERVER_ORIGIN}/demo/poisoned-base64`;
}

export function getCloakedDemoUrl(): string {
  return `${SERVER_ORIGIN}/demo/cloaked`;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly retryable: boolean;

  constructor(message: string, status: number, retryable = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryable = retryable;
  }
}

function parseApiErrorBody(
  body: unknown,
  status: number
): { message: string; retryable: boolean } {
  const retryable =
    status === 503 ||
    Boolean(
      typeof body === 'object' &&
        body !== null &&
        'retryable' in body &&
        (body as { retryable?: unknown }).retryable === true
    );

  if (typeof body === 'object' && body !== null) {
    const obj = body as {
      error?: string | { message?: string; code?: number };
      message?: string;
    };

    let rawMsg = '';
    if (typeof obj.error === 'string') {
      rawMsg = obj.error;
    } else if (obj.error && typeof obj.error === 'object' && typeof obj.error.message === 'string') {
      rawMsg = obj.error.message;
    } else if (typeof obj.message === 'string') {
      rawMsg = obj.message;
    }

    // Unwrap if rawMsg itself is a serialized Google/proxy JSON blob
    if (rawMsg.trim().startsWith('{')) {
      try {
        const inner = JSON.parse(rawMsg) as { error?: { message?: string; code?: number } };
        if (inner?.error?.code === 503 || retryable) {
          return {
            message: 'AI Referee is busy — 0 SOL moved. Click Verify again to retry.',
            retryable: true,
          };
        }
        if (inner?.error?.message) {
          return { message: inner.error.message, retryable };
        }
      } catch {
        // leave rawMsg as-is
      }
    }

    if (retryable && !rawMsg) {
      return {
        message: 'AI Referee is busy — 0 SOL moved. Click Verify again to retry.',
        retryable: true,
      };
    }

    if (rawMsg) {
      return { message: rawMsg, retryable };
    }
  }

  return {
    message:
      status === 503
        ? 'AI Referee is busy — 0 SOL moved. Click Verify again to retry.'
        : `Request failed (${status})`,
    retryable,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const parsed = parseApiErrorBody(body, res.status);
    throw new ApiError(parsed.message, res.status, parsed.retryable);
  }
  return res.json() as Promise<T>;
}

const DEFAULT_USER_SETTINGS: User = {
  id: 'solana_user',
  name: 'Solana Devnet Builder',
  email: '',
  role: 'client',
  walletAddress: '',
  country: 'Global (Solana Devnet)',
  language: 'en',
  voiceSettings: {
    enabled: true,
    voiceId: 'elevenlabs-aria',
    voiceLabel: 'ElevenLabs Referee Voice',
    speed: 1.0,
    autoPlayVerdicts: true,
  },
  notificationPrefs: {
    verdicts: true,
    payouts: true,
    persistenceAlerts: true,
    securityFlags: true,
    emailDigest: false,
  },
};

const ESCALATED_STORAGE_KEY = 'gp_escalated_disputes';
const READ_NOTIF_STORAGE_KEY = 'gp_read_notifications';

function readIdSet(key: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function writeIdSet(key: string, set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // ignore quota errors
  }
}

const DEMO_BOUNTIES: BackendBounty[] = [
  {
    id: 'demo_bounty_01',
    title: 'Demo Escrow: Pricing & SDK Documentation',
    description: 'Illustrative demo dataset when NEXT_PUBLIC_USE_MOCKS=true.',
    required_keywords: ['pricing', 'docs'],
    acceptance_criteria: ['Displays transparent pricing tiers', 'Includes SDK docs'],
    reward_sol: 0.1,
    client_wallet: 'DemoClientEscrowVault11111111111111111111111',
    status: 'tranche1_paid',
    persistence_window_seconds: 15,
    created_at: new Date(Date.now() - 3600_000).toISOString(),
    submissions: [
      {
        id: 'demo_sub_01',
        bounty_id: 'demo_bounty_01',
        worker_wallet: 'DemoWorker111111111111111111111111111111111',
        deliverable_url: 'https://supabase.com/pricing',
        status: 'tranche1_paid',
        injection_detected: false,
        threat_score: 0,
        stage1_passed: true,
        stage2_summary: 'Demo record: criteria verified; Tranche 1 paid.',
        criteria_results: [
          { criterion: 'Pricing tiers present', satisfied: true, quote: 'Starter $0 · Pro $25', fixHint: '' },
        ],
        defense_layers: [
          { layer: 'Layer 1 · CSS & Visual Concealment', status: 'pass', detail: 'Demo pass' },
        ],
        content_similarity: 100,
        initial_content_hash: 'demo_sha256_hash_01',
        tranche1_tx: 'DemoSignatureTranche1111111111111111111111111',
        recheck_available_at: new Date(Date.now() + 60_000).toISOString(),
        created_at: new Date(Date.now() - 1800_000).toISOString(),
      },
    ],
  },
];

export const api = {
  async getHealth(): Promise<{ ok: boolean; service: string; network: string }> {
    if (USE_MOCKS) {
      return { ok: true, service: 'ghostproof-demo', network: 'solana-devnet' };
    }
    return request<{ ok: boolean; service: string; network: string }>(API_ENDPOINTS.health);
  },

  async getEscrowVaultInfo(): Promise<EscrowVaultInfo> {
    if (USE_MOCKS) {
      return {
        vaultAddress: 'DemoEscrowVault1111111111111111111111111111',
        solBalance: 2.5,
        vaultBalanceSol: 2.5,
        solUsd: 70.46,
        usdEtb: 163.7,
        etbPerUsd: 163.7,
        priceSource: 'fallback',
        network: 'solana-devnet',
      };
    }

    interface RawEscrowInfo {
      vaultAddress?: string | null;
      vault_address?: string | null;
      solBalance?: number | null;
      sol_balance?: number | null;
      vaultBalanceSol?: number | null;
      vault_balance_sol?: number | null;
      solUsd?: number;
      sol_usd?: number;
      usdEtb?: number;
      usd_etb?: number;
      etbPerUsd?: number;
      etb_per_usd?: number;
      priceSource?: 'live' | 'fallback';
      price_source?: 'live' | 'fallback';
      source?: 'live' | 'fallback';
      fetchedAt?: number;
      network?: string;
    }

    const raw = await request<RawEscrowInfo>(API_ENDPOINTS.escrowInfo);
    const rawBalance = raw.vaultBalanceSol ?? raw.solBalance ?? raw.vault_balance_sol ?? raw.sol_balance;
    const parsedBalance = typeof rawBalance === 'number' && Number.isFinite(rawBalance) ? rawBalance : null;
    const rawSolUsd = Number(raw.solUsd ?? raw.sol_usd);
    const solUsd = Number.isFinite(rawSolUsd) && rawSolUsd > 0 ? rawSolUsd : 70.46;
    const rawEtb = Number(raw.usdEtb ?? raw.etbPerUsd ?? raw.usd_etb ?? raw.etb_per_usd);
    const usdEtb = Number.isFinite(rawEtb) && rawEtb > 0 ? rawEtb : 163.7;
    const priceSource: 'live' | 'fallback' =
      raw.priceSource ?? raw.price_source ?? raw.source ?? (rawSolUsd > 0 ? 'live' : 'fallback');

    return {
      vaultAddress: raw.vaultAddress ?? raw.vault_address ?? null,
      solBalance: parsedBalance,
      vaultBalanceSol: parsedBalance,
      solUsd,
      usdEtb,
      etbPerUsd: usdEtb,
      priceSource,
      fetchedAt: raw.fetchedAt,
      network: raw.network || 'solana-devnet',
    };
  },

  async getEscrows(): Promise<Escrow[]> {
    if (USE_MOCKS) {
      return DEMO_BOUNTIES.map((b, idx) => mapBackendBountyToEscrow(b, idx));
    }
    const raw = await request<BackendBounty[]>(API_ENDPOINTS.bounties);
    return raw.map((b, idx) => mapBackendBountyToEscrow(b, idx));
  },

  async getEscrow(id: string): Promise<Escrow> {
    if (USE_MOCKS) {
      const found = DEMO_BOUNTIES.find((b) => b.id === id) || DEMO_BOUNTIES[0];
      return mapBackendBountyToEscrow(found, 0);
    }
    const raw = await request<BackendBounty>(API_ENDPOINTS.bountyById(id));
    return mapBackendBountyToEscrow(raw, 0);
  },

  async createEscrow(input: CreateEscrowInput): Promise<Escrow> {
    const raw = await request<BackendBounty>(API_ENDPOINTS.bounties, {
      method: 'POST',
      body: JSON.stringify(mapCreateEscrowToBackend(input)),
    });
    return mapBackendBountyToEscrow(raw, 0);
  },

  async getStats(): Promise<BackendStats> {
    if (USE_MOCKS) {
      return {
        totalEscrows: 1,
        totalSolReward: 0.1,
        totalSolLocked: 0.05,
        totalSolReleased: 0.05,
        blockedInjections: 0,
        verifiedSubmissions: 1,
        pendingRechecks: 1,
        completedEscrows: 0,
      };
    }
    return request<BackendStats>(API_ENDPOINTS.stats);
  },

  async submitAndVerify(input: SubmitDeliverableInput): Promise<SubmissionRecord> {
    const raw = await request<BackendSubmission>(API_ENDPOINTS.verifySubmission, {
      method: 'POST',
      body: JSON.stringify({
        bounty_id: input.bountyId,
        worker_wallet: input.workerWallet,
        deliverable_url: input.deliverableUrl,
      }),
    });
    return mapSubmissionRecord(raw);
  },

  async triggerPersistenceRecheck(submissionId: string): Promise<SubmissionRecord> {
    const raw = await request<BackendSubmission>(API_ENDPOINTS.recheckSubmission(submissionId), {
      method: 'POST',
    });
    return mapSubmissionRecord(raw);
  },

  async verifyProof(submissionId: string): Promise<ProofVerificationResult> {
    return request<ProofVerificationResult>(API_ENDPOINTS.verifyProof(submissionId));
  },

  async appealSubmission(submissionId: string, appealReason: string): Promise<SubmissionRecord> {
    const raw = await request<BackendSubmission>(API_ENDPOINTS.appealSubmission(submissionId), {
      method: 'POST',
      body: JSON.stringify({ appeal_reason: appealReason }),
    });
    return mapSubmissionRecord(raw);
  },

  async getTransactions(): Promise<Transaction[]> {
    const raw = await request<BackendTransaction[]>(API_ENDPOINTS.transactions);
    return raw.map((t) => ({
      id: t.id,
      submissionId: t.submission_id,
      hash: t.hash,
      escrowId: t.escrow_id,
      escrowTitle: t.escrow_title,
      type: t.type,
      amount: Number(t.amount) || 0,
      currency: 'SOL',
      fromAddress: t.from_address,
      toAddress: t.to_address,
      network: t.network || 'Solana Devnet',
      status: t.status || 'confirmed',
      createdAt: t.created_at,
      explorerUrl: t.explorer_url,
    }));
  },

  async getAuditEvents(): Promise<AuditEvent[]> {
    const raw = await request<BackendAuditEvent[]>(API_ENDPOINTS.audit);
    return raw.map((a) => ({
      id: a.id,
      escrowId: a.escrow_id,
      escrowTitle: a.escrow_title,
      actor: a.actor as AuditEvent['actor'],
      action: a.action,
      outcome: a.outcome,
      detail: a.detail,
      transcript: a.transcript,
      audioUrl: a.audio_url ?? null,
      txHash: a.tx_hash ?? undefined,
      confidence: a.confidence ?? undefined,
      timestamp: a.timestamp,
    }));
  },

  async getPersistence(): Promise<PersistenceCheck[]> {
    const escrows = await this.getEscrows();
    return derivePersistenceChecks(escrows);
  },

  async getDisputes(): Promise<Dispute[]> {
    const escrows = await this.getEscrows();
    const escalated = readIdSet(ESCALATED_STORAGE_KEY);
    return deriveDisputes(escrows).map((d) =>
      escalated.has(d.id)
        ? { ...d, status: 'escalated_human', humanEscalationRequested: true }
        : d
    );
  },

  async escalateDispute(id: string): Promise<void> {
    const escalated = readIdSet(ESCALATED_STORAGE_KEY);
    escalated.add(id);
    writeIdSet(ESCALATED_STORAGE_KEY, escalated);
  },

  async getNotifications(): Promise<NotificationItem[]> {
    const escrows = await this.getEscrows();
    const readIds = readIdSet(READ_NOTIF_STORAGE_KEY);
    return deriveNotifications(escrows).map((n) =>
      readIds.has(n.id) ? { ...n, read: true } : n
    );
  },

  async markAllNotificationsRead(): Promise<void> {
    const items = await this.getNotifications();
    const readIds = readIdSet(READ_NOTIF_STORAGE_KEY);
    items.forEach((n) => readIds.add(n.id));
    writeIdSet(READ_NOTIF_STORAGE_KEY, readIds);
  },

  async getSolanaBalance(address: string): Promise<number> {
    if (!address) return 0;
    try {
      const data = await request<{ solBalance: number }>(API_ENDPOINTS.solanaBalance(address));
      return Number(data.solBalance) || 0;
    } catch {
      try {
        const connection = new Connection(SOLANA_RPC_URL, 'confirmed');
        const lamports = await connection.getBalance(new PublicKey(address));
        return Number(lamports) / LAMPORTS_PER_SOL;
      } catch {
        return 0;
      }
    }
  },

  async getUser(): Promise<User> {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('gp_user_prefs');
      if (saved) {
        try {
          return { ...DEFAULT_USER_SETTINGS, ...JSON.parse(saved) };
        } catch {
          // ignore
        }
      }
    }
    return DEFAULT_USER_SETTINGS;
  },

  async updateUser(patch: Partial<User>): Promise<User> {
    const current = await this.getUser();
    const next = { ...current, ...patch };
    if (typeof window !== 'undefined') {
      localStorage.setItem('gp_user_prefs', JSON.stringify(next));
    }
    return next;
  },
};
