'use client';

import { useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useVerifyProof } from '@/hooks/useTransactions';
import { getErrorMessage } from '@/lib/utils';
import type { ProofVerificationResult } from '@/types';

export function VerifyProofButton({
  submissionId,
  compact = false,
}: {
  submissionId: string;
  compact?: boolean;
}) {
  const verifyProof = useVerifyProof();
  const [result, setResult] = useState<ProofVerificationResult | null>(null);

  const handleVerify = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const data = await verifyProof.mutateAsync(submissionId);
      setResult(data);
      if (data.verifiedOnChain) {
        toast.success('Cryptographic SPL Memo verified on Solana Devnet!');
      } else {
        toast.warning('Transaction found, but v2 audit hash memo did not match.');
      }
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Could not verify on-chain receipt'));
    }
  };

  if (result) {
    return (
      <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs">
        {result.verifiedOnChain ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        ) : (
          <XCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
        )}
        <span className="font-semibold text-emerald-300">
          {result.verifiedOnChain ? 'On-Chain Receipt Verified' : 'Memo Mismatch'}
        </span>
        {result.slot && <span className="font-mono text-[11px] text-[var(--text-muted)]">Slot #{result.slot}</span>}
        {result.onChainMemo && !compact && (
          <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate max-w-[260px]">
            {result.onChainMemo}
          </span>
        )}
        <a
          href={result.explorerUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[#7BA0FF] hover:underline"
        >
          Explorer <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleVerify}
      disabled={verifyProof.isPending}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-3 py-1.5 text-xs font-semibold text-[#7BA0FF] hover:bg-[#4F7CFF]/25 transition-colors"
    >
      {verifyProof.isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <ShieldCheck className="h-3.5 w-3.5" />
      )}
      {verifyProof.isPending ? 'Verifying...' : 'Verify On-Chain Receipt'}
    </button>
  );
}
