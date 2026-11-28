import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import {
  injectedWallet,
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { createConfig, http } from 'wagmi';
import { arbitrum, base, baseSepolia, mainnet, polygon, sepolia } from 'wagmi/chains';

const CHAIN_MAP = {
  baseSepolia,
  base,
  arbitrum,
  polygon,
  mainnet,
  sepolia,
} as const;

type ChainKey = keyof typeof CHAIN_MAP;

function resolveChains() {
  const envKey = (process.env.NEXT_PUBLIC_DEFAULT_CHAIN || 'baseSepolia') as ChainKey;
  const envChainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 0);

  const allChains = Object.values(CHAIN_MAP);
  const primary =
    CHAIN_MAP[envKey] ||
    allChains.find((c) => c.id === envChainId) ||
    baseSepolia;

  const rest = allChains.filter((c) => c.id !== primary.id);
  return [primary, ...rest] as const;
}

export const configuredChains = resolveChains();

const projectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-ghostproof-project-id';

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recommended',
      wallets: [injectedWallet, metaMaskWallet, rainbowWallet, walletConnectWallet],
    },
  ],
  {
    appName: 'Ghost-Proof Escrow',
    projectId,
  }
);

export const wagmiConfig = createConfig({
  connectors,
  chains: configuredChains,
  transports: {
    [baseSepolia.id]: http(),
    [base.id]: http(),
    [arbitrum.id]: http(),
    [polygon.id]: http(),
    [mainnet.id]: http(),
    [sepolia.id]: http(),
  },
  ssr: true,
});
