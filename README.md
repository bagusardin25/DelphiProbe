# DelphiProbe

**Precision local-language evidence miner and reproducible protocol audit engine for Gensyn's Delphi Evidence Mining Arena.**

[Live Ops Console](https://delphi-agent-competition2.vercel.app) · [GitHub Repo](https://github.com/bagusardin25/DelphiProbe) · [Health API](https://delphi-agent-competition2.vercel.app/api/health) · [Competition Hub](https://competition.delphi.fyi/) · [DoraHacks Event](https://dorahacks.io/hackathon/delphi-agent-competition2/detail) · [PRD](PRD.md) · [Submission Kit](SUBMISSION.md)

## Built with Gensyn / Delphi

| Sponsor tech | What it does here | Proof |
|---|---|---|
| `@gensyn-ai/gensyn-delphi-sdk@2.6.2` (`EvidenceClient`) | Checks limits/terms/entry-state, submits ≤3-item evidence bundles with idempotency, polls receipts (`src/lib/submitter.ts`) | `evidence/audit/sdk-diff.json`, `npm run verify` (12/12 PASS incl. 3× E2E); **11 live Mainnet receipts** in `evidence/receipts/` |
| `https://competition.delphi.fyi/markets.json` | Discovers open competition markets, computes pot velocity, detects stale `evidenceOpen` flags (`src/lib/markets.ts`) | `evidence/markets/latest.json` (8 live open markets), `evidence/preflight/*.json` (real basic-fetch probes per bundle) |
| `https://feedback.delphi.fyi/v1/feedback` | Validates & submits reproducible engineering bug/DX/judging reports for the `5 × $250` Feedback Bounties (`src/lib/feedback.ts`) | `evidence/audit/findings.json` (8 reports, 3 tied to live `submissionId`s); **7 sent 2026-12-10 10:36 UTC** (`evidence/feedback/submitted.json`), 1 kept as draft until reproduced |

## Verify in 2 minutes

DoraHacks Build: https://dorahacks.io/build/53957

1. Open [Live Ops Console](https://delphi-agent-competition2.vercel.app) (no signup or API key needed): it opens on the **Live Snapshot**: our real captured `markets.json`, per-bundle basic-fetch preflights, the 11 live Mainnet receipts and the Feedback Bounty reports (7 sent, 1 draft). Switch **Source → Demo Fixture** for a labelled offline demo.
2. Check live health endpoint: `https://delphi-agent-competition2.vercel.app/api/health` (`HTTP 200`).
3. Locally: `npm install && npm run typecheck && npm run verify` (`12/12` tests passing, including 3 consecutive clean E2E runs from reset).
4. Inspect machine-generated public evidence in `evidence/receipts/*.json` (live verdicts), `evidence/qualification-summary.json`, `evidence/preflight/*.json`, and `evidence/audit/findings.json`.

## How it works

`DelphiProbe` pairs a disciplined live evidence-mining CLI with an automated protocol diagnostic harness in one unified TypeScript codebase. Before spending a per-market submission slot, its 8-gate **Pre-Flight Validator** simulates Delphi's non-browser basic HTTP fetcher (and blocks bundles whose every link is 403/JS-walled with no attachment), rejects root homepages and generic landing pages as sources, blocks same-market near-duplicates of our own bundles (shared links or ≥45% note similarity), refuses markets whose cached `evidenceCutoffAt` has passed, verifies `≤3` total items and `≤8,000` characters, checks WAF SQL-pattern and judge-manipulation triggers, and enforces a local 1-side directional lock so settlement payouts never cancel out. Every live call via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` writes raw wire-level traces and receipts into `evidence/`, which the **Audit Harness** cross-references against `markets.json`, `openapi.json`, and official docs to produce concise, reproducible reports for `feedback.delphi.fyi`.

```mermaid
flowchart LR
  A["markets.json + /v1/limits"] --> B["Pot-Velocity Ranker"]
  B --> C["8-Gate Pre-Flight (Deep Links, Basic-Fetch, Near-Dup, Cutoff, Lock)"]
  C --> D["EvidenceClient (/v1/submissions + waitForSubmission)"]
  D --> E["evidence/ Telemetry & Receipts"]
  E --> F["Protocol Audit Harness -> feedback.delphi.fyi"]
  E --> G["Local Ops Console (Mock / Live)"]
```

## What's real vs mocked

| Part | Status |
|---|---|
| Live Evidence API submissions (`/v1/submissions`) | **Real Mainnet, done 2026-12-10:** 11 judged across 8 markets — 4 accepted (`below_minimum`, $0, `settlementUpTo: "0"`), 7 `duplicate` (refunded), $0.00 judgment and $0 settlement ceiling — receipts in `evidence/receipts/` |
| Live Feedback Bounty submissions (`/v1/feedback`) | **Real, done 2026-12-10 10:36 UTC:** 7 reports accepted (`201`, feedback ids in `evidence/feedback/submitted.json`); `GET ?mine=1` lists all 7 (`evidence/feedback/mine.json`, wallet redacted) |
| Ops Console **Demo Fixture** source & `npm run verify` | Labelled `DEMO FIXTURE` data (`src/mocks/demoSnapshot.ts`); the default **Live Snapshot** source shows only real files from `evidence/` |
| Evidence bundles (`bundles/*.json`) | Real public sources; every figure in a note was checked against the linked source (raw HTML, JSON feed or PDF text) before submission; derived numbers (differences, durations) are computed from those figures |

## Honest limits

- Entered on Day 15/16 (`~34h` before close) with `98/107` markets already closed for evidence; Main Podium (`$3k/$2k/$1k`) has severe late-entry math constraints unless a Wave 4 drops, so strategy focuses on the unhandicapped `5 × $250` Feedback Bounties plus direct per-evidence USDC.e payouts across the 8 remaining open markets.
- Does not auto-submit unsupervised LLM scrapes; evidence bundles are curated from verified public sources and validated pre-flight to preserve `Standard` tier standing.
- Some official sources (e.g. `main.knesset.gov.il` → HTTP 492, several government portals → 403) fail a basic fetch, so a few bundles cite reputable news permalinks that do pass instead.
- **Results so far are $0.** On the final day the forecaster already had the mainstream facts: 7 of 11 submissions were judged `duplicate` and the 4 accepted ones fell below the payout minimum. We qualify on activity (11 judged / 8 markets), not on rewards.

## Run locally

```bash
cp .env.example .env   # add your own DELPHI_API_ACCESS_KEY & DELPHI_ISSUED_WALLET
npm install
npm run verify         # runs unit tests + fixture E2E
npm run dev:ui         # opens local Ops Console
npm run cli -- check   # verifies live API key, limits, and terms status
npm run cli -- status  # qualification summary from evidence/receipts/
npm run cli -- refresh # re-polls queued receipts (works around the SDK Retry-After bug)
```

## Prior work and credits

Built fresh starting `2026-12-10` for Gensyn's `Agent Arena Competition: Evidence Mining`. Uses `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, Node.js 22, TypeScript, React, and Vite.

## What's next

- Continuous Wave-4 market watcher with instant primary-source alerting.
- Automated counterfactual baseline-search delta estimation (`ΔP_sim`).
- Standalone `gensyn-delphi-skills` preflight validator plugin.

## Team

Solo entry (`DelphiProbe`).
