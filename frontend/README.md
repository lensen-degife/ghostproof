# Ghost-Proof Frontend

**Verified work. Locked funds. Spoken verdicts. No ghosts.**

Complete Next.js (App Router) + TypeScript + Tailwind CSS frontend for **Ghost-Proof**, an AI-referee escrow platform for global freelance payments.

## Quick Start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Base URL for your backend API |
| `NEXT_PUBLIC_USE_MOCKS` | `true` | Set to `false` to call your live backend instead of built-in mocks |
| `NEXT_PUBLIC_DEFAULT_CHAIN` | `baseSepolia` | Primary wagmi chain (`baseSepolia`, `base`, `arbitrum`, `polygon`, `mainnet`, `sepolia`) |
| `NEXT_PUBLIC_CHAIN_ID` | `84532` | Fallback chain ID if not matched by name |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | `demo-ghostproof-project-id` | WalletConnect Cloud project ID |
| `NEXT_PUBLIC_EXPLORER_URL` | `https://sepolia.basescan.org` | Block explorer base URL |

## Backend Integration

1. **Routes & Client**: `lib/api.ts` contains the single typed API client and `USE_MOCKS` toggle.
2. **Field Mapping**: `lib/mappers.ts` centralizes `API_ENDPOINTS`, `FIELD_MAP`, and all request/response mappers so backend schema differences only require editing one file.
3. **Hooks**: `hooks/` holds TanStack Query hooks for escrows, verdicts, persistence checks, wallet transactions, disputes, audit events, notifications, and user settings.
