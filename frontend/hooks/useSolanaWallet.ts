'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePollar } from '@pollar/react';
import { SOLANA_RPC_URL } from '@/lib/api';
import { isValidSolanaAddress } from '@/lib/utils';

const MANUAL_WALLET_STORAGE_KEY = 'gp_manual_solana_wallet';
const PREFERRED_NET_KEY = 'gp_preferred_network';

export function useSolanaWallet() {
  const {
    isAuthenticated,
    wallet,
    wallets,
    verified,
    configStatus,
    login,
    logout: pollarLogout,
    openLoginModal,
    openWalletBalanceModal,
    openSendModal,
    openTxHistoryModal,
  } = usePollar();

  const [manualAddress, setManualAddressState] = useState<string>('');
  const [networkOverride, setNetworkOverride] = useState<'devnet' | 'mainnet' | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = localStorage.getItem(MANUAL_WALLET_STORAGE_KEY) || '';
      if (saved && isValidSolanaAddress(saved)) {
        setManualAddressState(saved);
      }
      const savedNet = localStorage.getItem(PREFERRED_NET_KEY);
      if (savedNet === 'mainnet' || savedNet === 'devnet') {
        setNetworkOverride(savedNet);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const setManualAddress = useCallback((next: string) => {
    const trimmed = next.trim();
    setManualAddressState(trimmed);
    if (trimmed) {
      localStorage.setItem(MANUAL_WALLET_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(MANUAL_WALLET_STORAGE_KEY);
    }
  }, []);

  const solanaWallet =
    wallets.find((w) => String(w.chain || '').toUpperCase().includes('SOL')) ?? wallet;

  const pollarAddress = solanaWallet?.address || '';
  const address = pollarAddress || manualAddress;

  const isRpcDevnet = SOLANA_RPC_URL.toLowerCase().includes('devnet');
  const networkMismatch =
    networkOverride === 'mainnet' || (!networkOverride && !isRpcDevnet);

  const switchToDevnet = useCallback(() => {
    setNetworkOverride('devnet');
    if (typeof window !== 'undefined') {
      localStorage.setItem(PREFERRED_NET_KEY, 'devnet');
    }
  }, []);

  const simulateWrongNetwork = useCallback(() => {
    setNetworkOverride('mainnet');
    if (typeof window !== 'undefined') {
      localStorage.setItem(PREFERRED_NET_KEY, 'mainnet');
    }
  }, []);

  const loginWithGoogle = useCallback(() => {
    login({ provider: 'google' });
  }, [login]);

  const logout = useCallback(() => {
    if (isAuthenticated) {
      pollarLogout();
    }
    setManualAddress('');
  }, [isAuthenticated, pollarLogout, setManualAddress]);

  return {
    isAuthenticated: isAuthenticated || Boolean(manualAddress),
    isPollarAuthenticated: isAuthenticated,
    verified,
    address,
    pollarAddress,
    manualAddress,
    isManualAddress: !pollarAddress && Boolean(manualAddress),
    setManualAddress,
    loginWithGoogle,
    openLoginModal,
    openWalletBalanceModal,
    openSendModal,
    openTxHistoryModal,
    logout,
    isLoading: configStatus === 'loading',
    networkMismatch,
    switchToDevnet,
    simulateWrongNetwork,
  };
}
