import { Connection } from '@solana/web3.js';

export const FALLBACK_DEVNET_RPC = 'https://api.devnet.solana.com';

const FAILOVER_PATTERN =
  /\b(401|403|429|502|503|504)\b|unauthorized|forbidden|rate\s*limit|too\s*many\s*requests|failed\s+to\s+get\s+recent\s+blockhash|timeout|timed\s*out|etimedout|econnrefused|econnreset|enotfound|fetch\s+failed|network/i;

function getRpcCandidates(): string[] {
  const primary = process.env.SOLANA_RPC_URL?.trim();
  if (primary && primary !== FALLBACK_DEVNET_RPC) {
    return [primary, FALLBACK_DEVNET_RPC];
  }
  return [FALLBACK_DEVNET_RPC];
}

function redactRpcUrl(rpcUrl: string): string {
  try {
    const parsed = new URL(rpcUrl);
    const hasSecretPath = parsed.pathname.length > 1;
    const hasQuery = parsed.search.length > 0;
    if (hasSecretPath || hasQuery) {
      return `${parsed.protocol}//${parsed.host}/***`;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return '[configured-rpc]';
  }
}

function isFailoverError(err: unknown): boolean {
  if (!err) return false;
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && 'message' in err
        ? String((err as { message?: unknown }).message)
        : String(err);

  const statusCode =
    typeof err === 'object' && err !== null && 'status' in err
      ? String((err as { status?: unknown }).status)
      : '';

  return FAILOVER_PATTERN.test(message) || FAILOVER_PATTERN.test(statusCode);
}

/**
 * Executes a Solana Devnet operation using the primary SOLANA_RPC_URL first
 * and transparently fails over to the public Devnet RPC on auth, rate-limit,
 * blockhash, or network/timeout errors.
 */
export async function withSolanaRpc<T>(
  fn: (connection: Connection, rpcUrl: string) => Promise<T>
): Promise<T> {
  const candidates = getRpcCandidates();
  let lastError: unknown;

  for (let i = 0; i < candidates.length; i += 1) {
    const rpcUrl = candidates[i];
    const connection = new Connection(rpcUrl, 'confirmed');
    try {
      return await fn(connection, rpcUrl);
    } catch (err) {
      lastError = err;
      const hasFallback = i < candidates.length - 1;
      if (hasFallback && isFailoverError(err)) {
        const shortMsg =
          err instanceof Error ? err.message.split('\n')[0].slice(0, 140) : 'RPC error';
        console.warn(
          `[solanaRpc] Primary RPC (${redactRpcUrl(rpcUrl)}) failed (${shortMsg}); retrying via fallback Devnet RPC.`
        );
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}
