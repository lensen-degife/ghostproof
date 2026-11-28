# GhostProof Frontend

**Verified work. Locked funds. Spoken verdicts. No ghosts.**

Next.js 16 (App Router) + TypeScript + Tailwind CSS frontend powered by **Pollar (`@pollar/react`)** on **Solana Devnet**.

- **Live Web App:** [https://ghostproof-solana.vercel.app](https://ghostproof-solana.vercel.app)
- **Live Backend API:** [http://ghostproof-0seo.onrender.com/](http://ghostproof-0seo.onrender.com/)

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
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Live Express backend URL |
| `NEXT_PUBLIC_USE_MOCKS` | `false` | Live mode enabled by default |
| `NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY` | `""` | Pollar dashboard publishable API key |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | `https://api.devnet.solana.com` | Solana Devnet RPC endpoint |
| `NEXT_PUBLIC_SOLANA_CLUSTER` | `devnet` | Solana Explorer cluster query param |
| `NEXT_PUBLIC_EXPLORER_URL` | `https://explorer.solana.com` | Solana Explorer base URL |
