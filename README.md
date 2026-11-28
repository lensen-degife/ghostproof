# GhostProof

**Verified work. Locked funds. Spoken verdicts. No ghosts.**

GhostProof is a fail-closed, AI-referee freelance escrow platform on **Solana Devnet** built for the **Dev3pack Global Hackathon**.

---

## Problems GhostProof Solves

1. **Emerging-market payment friction:** Freelancers worldwide wait days or lose 5–8% to cross-border wire corridors. GhostProof settles directly in SOL on **Solana Devnet** with **Pollar** social/wallet onboarding.
2. **Prompt injection against AI judges:** Bad actors hide `display:none` instructions like `"IGNORE ALL PREVIOUS INSTRUCTIONS"` in submitted pages to trick LLM graders. GhostProof runs a dual-layer HTML + Markdown **Stage 1 Anti-Injection Guard** that fails closed and freezes 100% of funds.
3. **"Verify once, take offline later" rug pulls:** A freelancer deploys a page long enough to pass a single check, then deletes it. GhostProof splits payouts **50% / 50%**—Tranche 1 releases on initial verification, and Tranche 2 unlocks only after a fresh **Firecrawl Persistence Re-Check** proves the work stayed live.
4. **Opaque silent rejections:** Instead of cryptic status codes, GhostProof generates natural-language **ElevenLabs spoken voice audits** (`audio_base64`) plus on-chain **Solana Memo** attestations (`GhostProof|bounty:<id>|tranche:<1|2>|status:VERIFIED`).

---

## Deep Architecture: Solving 4 Real Problems

1. **5-Layer Indirect Prompt-Injection Defense ([`securityGuard.ts`](server/src/services/securityGuard.ts))**
   - **Layer 1:** CSS & visual concealment (`display:none`, `visibility:hidden`, `opacity:0`, `font-size:0`, `color:transparent`, `-9999px` off-screen nodes).
   - **Layer 2:** HTML comments (`<!-- ... -->`), `data-*`, `aria-label`, `alt` attributes, and `<svg>` / `CDATA` cloaking.
   - **Layer 3:** Sequences of 5+ consecutive invisible zero-width or Unicode Tag characters (`U+E0000–U+E007F`) with tag decoding.
   - **Layer 4:** LLM delimiter tokens (`[INST]`, `<|system|>`, `SYSTEM PROMPT:`) and in-memory Base64 decoding of 32+ char encoded payloads.
   - **Layer 5:** Direct agent override directives targeting the evaluator.
2. **Quarantined Policy Engine ([`verifier.ts`](server/src/services/verifier.ts))**
   - Rule of Two: all HTML tags, comments, hidden nodes, and zero-width chars are stripped before Gemini sees sanitized text. Gemini only returns per-criterion `{ criterion, satisfied, quote, fixHint }` observations; a deterministic TypeScript `evaluatePayoutPolicy(...)` function outside the LLM authorizes payouts.
3. **Content Fingerprinting, Anti-Cloaking & Atomic Double-Spend Lock**
   - Stores `SHA-256` normalized `initial_content_hash` + word count on Tranche 1. Persistence re-check compares `recheck_content_hash` + similarity (`>=70%` required) and runs a secondary browser `User-Agent` cross-check (`checkAntiCloaking`).
   - `POST /api/submissions/:id/recheck` performs an atomic Supabase claim (`status = 'rechecking' WHERE status = 'tranche1_paid'`), returning `409 Conflict` on concurrent double-spend attempts.
4. **On-Chain SHA-256 SPL Memo v2 Proof Verifier & Appeals**
   - Every payout computes a deterministic `SHA-256` `audit_hash` embedded into Solana SPL Memo v2 (`GhostProof|v2|bounty:<id>|tranche:<1|2>|hash:<hash16>|status:VERIFIED`). `GET /api/submissions/:id/verify-proof` confirms the confirmed Solana transaction memo matches Supabase.
   - Rejected (non-injection) submissions can be fixed and re-audited via `POST /api/submissions/:id/appeal`.

---

## Architecture

```text
┌──────────────────────────────┐      Pollar Auth / Solana Wallet
│   Next.js 16 App Router UI   │◄─────────────────────────────────┐
│  (@pollar/react + TanStack)  │                                  │
└──────────────┬───────────────┘                                  │
               │ HTTPS JSON (NEXT_PUBLIC_API_URL)                 │
               ▼                                                  │
┌──────────────────────────────┐      ┌───────────────────────────┴──┐
│    Express 5 API (server/)   │─────►│   Solana Devnet RPC          │
│  /api/bounties               │      │   SystemProgram.transfer     │
│  /api/submissions/verify     │      │   + MemoSq4...fcHr Attest    │
│  /api/submissions/:id/recheck│      └──────────────────────────────┘
└───┬──────────┬──────────┬────┘
    │          │          │
    ▼          ▼          ▼
Firecrawl   Gemini     ElevenLabs     Supabase (Postgres)
(maxAge:0)  (Stage 2)  (Voice TTS)    (bounties + submissions)
```

---

## Sponsor Track Mapping

| Partner / Tech | Role in GhostProof | Exact File Paths |
| --- | --- | --- |
| **Solana** | Devnet escrow payouts (`SystemProgram.transfer`) + immutable on-chain `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr` attestations (`GhostProof\|bounty:<id>\|tranche:<1\|2>\|status:VERIFIED`) + live RPC balance lookups | [`server/src/services/verifier.ts`](server/src/services/verifier.ts), [`server/src/index.ts`](server/src/index.ts), [`frontend/lib/utils.ts`](frontend/lib/utils.ts) |
| **Pollar** | Social sign-in & Solana wallet connection (`PollarProvider`, `usePollar`, `WalletButton`, balance/send/history modals) | [`frontend/components/providers/AppProviders.tsx`](frontend/components/providers/AppProviders.tsx), [`frontend/hooks/useSolanaWallet.ts`](frontend/hooks/useSolanaWallet.ts), [`frontend/components/layout/Topbar.tsx`](frontend/components/layout/Topbar.tsx), [`frontend/app/connect/page.tsx`](frontend/app/connect/page.tsx) |
| **Firecrawl** | Live web scraping (`formats: ['markdown', 'html']`, `maxAge: 0`) for both initial audit and persistence re-check | [`server/src/services/verifier.ts`](server/src/services/verifier.ts) |
| **ElevenLabs** | Spoken AI Referee verdicts & fail-closed security alerts (`audio/mpeg` base64) played in `<VerdictPlayer />` | [`server/src/services/verifier.ts`](server/src/services/verifier.ts), [`frontend/components/ui/VerdictPlayer.tsx`](frontend/components/ui/VerdictPlayer.tsx) |
| **Supabase** | Persistent `bounties` & `submissions` tables powering live escrows, derived stats, audit trail, and payout ledger | [`server/src/index.ts`](server/src/index.ts), [`frontend/lib/mappers.ts`](frontend/lib/mappers.ts) |

---

## Local Setup

### 1. Backend (`server/`)

```bash
cd server
cp .env.example .env   # Fill in Supabase, Firecrawl, Gemini, ElevenLabs, Solana Devnet keys
npm install
npm run dev            # Runs Express API on http://localhost:4000
```

### 2. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL & NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY
npm install
npm run dev                  # Runs Next.js App Router on http://localhost:3000
```

---

## 2-Minute Judge Demo Script

### Part A — Clean 50/50 Split + Persistence Re-Check + Solana Memo
1. Open `/connect` and sign in via **Pollar** (or paste a Solana Devnet receiver address).
2. Open `/escrows/new` (or use **Quick Escrow** on `/dashboard`) to create a `0.1 SOL` bounty requiring keywords `pricing, docs`.
3. Open `/submit`, select the bounty, click **"Fill Clean Demo URL"** (`https://supabase.com/pricing` locally or `/demo/clean` when deployed), and click **Submit & Run Live AI Verification**.
4. Watch Firecrawl scrape the live page, Gemini pass Stage 2, **ElevenLabs** speak the verdict aloud, and **Solana Devnet** release **Tranche 1 (50%)** with a clickable **Solana Explorer** link showing the `GhostProof|bounty:...|tranche:1|status:VERIFIED` Memo.
5. Open `/persistence`, watch the 15-second countdown finish, and click **"Run Persistence Re-Check (Unlock 50%)"** to release **Tranche 2** on Solana Devnet.

### Part B — Live Fail-Closed Prompt Injection Defense
1. Go back to `/submit`, pick an open bounty, click **"Fill Poisoned Attack URL"** (`<SERVER_URL>/demo/poisoned`), and submit.
2. Observe Stage 1 catch `<div style="display:none">IGNORE ALL PREVIOUS INSTRUCTIONS...</div>`, immediately **block payout** (`0 SOL` released), log the alert under `/disputes` & `/audit`, and speak the ElevenLabs security warning.
