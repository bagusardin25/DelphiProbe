# DelphiProbe

**Precision local-language evidence miner and reproducible protocol audit engine for Gensyn's Delphi Evidence Mining Arena.**

[Live Ops Console](https://delphi-agent-competition2.vercel.app) · [GitHub Repo](https://github.com/bagusardin25/DelphiProbe) · [Health API](https://delphi-agent-competition2.vercel.app/api/health) · [Competition Hub](https://competition.delphi.fyi/) · [DoraHacks Event](https://dorahacks.io/hackathon/delphi-agent-competition2/detail) · [PRD](PRD.md) · [Submission Kit](SUBMISSION.md)

*(Ops Console screenshot to be added after P5 build)*

## Built with Gensyn / Delphi

| Sponsor tech | What it does here | Proof |
|---|---|---|
| `@gensyn-ai/gensyn-delphi-sdk@2.6.2` (`EvidenceClient`) | Checks limits/terms/entry-state, submits ≤3-item evidence bundles with idempotency, polls receipts (`src/lib/submitter.ts`) | `evidence/audit/sdk-diff.json`, `npm run verify` (10/10 PASS incl. 3× E2E); live Mainnet receipts pending `.env` key |
| `https://competition.delphi.fyi/markets.json` | Discovers open competition markets, computes pot velocity, detects stale `evidenceOpen` flags (`src/lib/markets.ts`) | `evidence/markets/latest.json` (8 live open markets), `evidence/preflight/*.json` (10 live URL probes) |
| `https://feedback.delphi.fyi/v1/feedback` | Validates & submits reproducible engineering bug/DX/judging reports for the `5 × $250` Feedback Bounties (`src/lib/feedback.ts`) | `evidence/audit/findings.json` (6 verified reports ready); live `201` POST pending Gate G6 & `.env` key |

## Verify in 2 minutes

1. Open [Live Ops Console](https://delphi-agent-competition2.vercel.app) (no signup or API key needed): browse **Demo Fixture Mode** or switch **Source → Live Snapshot** to inspect our real captured `markets.json`, 10 live basic-fetch preflights, and 6 verified Feedback Bounty reports.
2. Check live health endpoint: `https://delphi-agent-competition2.vercel.app/api/health` (`HTTP 200`).
3. Locally: `npm install && npm run typecheck && npm run verify` (`10/10` tests passing, including 3 consecutive clean E2E runs from reset).
4. Inspect machine-generated public evidence in `evidence/markets/latest.json`, `evidence/preflight/*.json`, and `evidence/audit/findings.json`.

## How it works

`DelphiProbe` pairs a disciplined live evidence-mining CLI with an automated protocol diagnostic harness in one unified TypeScript codebase. Before spending one of a market's 3 precious submission slots, its **Pre-Flight Validator** simulates Delphi's non-browser basic HTTP fetcher, verifies `≤3` total items and `≤8,000` characters, checks WAF SQL-pattern triggers, and enforces a local 1-side directional lock so settlement payouts never cancel out. Every live call via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` writes raw wire-level traces and receipts into `evidence/`, which the **Audit Harness** cross-references against `markets.json`, `openapi.json`, and official docs to produce concise, reproducible reports for `feedback.delphi.fyi`.

```mermaid
flowchart LR
  A["markets.json + /v1/limits"] --> B["Pot-Velocity Ranker"]
  B --> C["Pre-Flight Validator (Basic-Fetch, <=3 Items, Directional Lock)"]
  C --> D["EvidenceClient (/v1/submissions + waitForSubmission)"]
  D --> E["evidence/ Telemetry & Receipts"]
  E --> F["Protocol Audit Harness -> feedback.delphi.fyi"]
  E --> G["Local Ops Console (Mock / Live)"]
```

## What's real vs mocked

| Part | Status |
|---|---|
| Live Evidence API submissions (`/v1/submissions`) | Real Mainnet execution *(not yet — pending P7)* |
| Live Feedback Bounty submissions (`/v1/feedback`) | Real Mainnet execution *(not yet — pending P11)* |
| Local Ops Console default view & `npm run verify` | Labelled mock fixture (`fixtures/demo-snapshot.json`) when no API key is configured |

## Honest limits

- Entered on Day 15/16 (`~34h` before close) with `98/107` markets already closed for evidence; Main Podium (`$3k/$2k/$1k`) has severe late-entry math constraints unless a Wave 4 drops, so strategy focuses on the unhandicapped `5 × $250` Feedback Bounties plus direct per-evidence USDC.e payouts across the 8 remaining open markets.
- Does not auto-submit unsupervised LLM scrapes; evidence bundles are curated from verified public primary sources and validated pre-flight to preserve `Standard` tier standing.

## Run locally

```bash
cp .env.example .env   # add your own DELPHI_API_ACCESS_KEY & DELPHI_ISSUED_WALLET
npm install
npm run verify         # runs unit tests + fixture E2E
npm run dev:ui         # opens local Ops Console
npm run cli -- check   # verifies live API key, limits, and terms status
```

## Prior work and credits

Built fresh starting `2026-12-10` for Gensyn's `Agent Arena Competition: Evidence Mining`. Uses `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, Node.js 22, TypeScript, React, and Vite.

## What's next

- Continuous Wave-4 market watcher with instant primary-source alerting.
- Automated counterfactual baseline-search delta estimation (`ΔP_sim`).
- Standalone `gensyn-delphi-skills` preflight validator plugin.

## Team

Solo entry (`DelphiProbe`).
