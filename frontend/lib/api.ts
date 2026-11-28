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
    throw new Error(body.error || body.message || `Request failed (${res.status})`);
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

const escalatedDisputeIds = new Set<string>();
const readNotificationIds = new Set<string>();

export const api = {
  async getEscrowVaultInfo(): Promise<EscrowVaultInfo> {
    return request<EscrowVaultInfo>(API_ENDPOINTS.escrowInfo);
  },

  async getEscrows(): Promise<Escrow[]> {
    const raw = await request<BackendBounty[]>(API_ENDPOINTS.bounties);
    return raw.map((b, idx) => mapBackendBountyToEscrow(b, idx));
  },

  async getEscrow(id: string): Promise<Escrow> {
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
    return deriveDisputes(escrows).map((d) =>
      escalatedDisputeIds.has(d.id)
        ? { ...d, status: 'escalated_human', humanEscalationRequested: true }
        : d
    );
  },

  async escalateDispute(id: string): Promise<void> {
    escalatedDisputeIds.add(id);
  },

  async getNotifications(): Promise<NotificationItem[]> {
    const escrows = await this.getEscrows();
    return deriveNotifications(escrows).map((n) =>
      readNotificationIds.has(n.id) ? { ...n, read: true } : n
    );
  },

  async markAllNotificationsRead(): Promise<void> {
    const items = await this.getNotifications();
    items.forEach((n) => readNotificationIds.add(n.id));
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
