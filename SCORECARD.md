# SCORECARD — DelphiProbe

> Scored as a skeptical judge who has two minutes and the live URL (`https://delphi-agent-competition2.vercel.app`). Only verifiable things count — planned or unsubmitted Mainnet execution scores zero for live outcomes. Reviewer: **fresh context — independent research subagent (`a6f508bb`, Gemini 4 Neon)**. Date: **Thu 10 Dec 2026 15:44 WIB (08:44 UTC)**.

## Current score (Iteration 0 — Baseline before `genjot` & live `.env` execution)

| Criterion | Weight | Score 0-10 | Evidence (URL / file / test) | Biggest gap |
|---|---:|---:|---|---|
| Forecast-Moving Info Value | 20% | **3.0** | Live `markets.json` ranked (`evidence/markets/latest.json`), 10 drafted bundles (`bundles/`), `@gensyn-ai/gensyn-delphi-sdk@2.6.2` wired (`src/lib/submitter.ts`, 3× mocked E2E) | **0 live Mainnet submissions & `$0.00` USDC.e (`evidence/receipts/` empty)**; bundles link generic root homepages instead of deep primary permalinks; `02-brazil` duplicates `01` IPCA-15; Delhi-NCR missing |
| Verification, Novelty & Anti-Dup | 20% | **5.0** | 5-gate `src/lib/preflight.ts`, 10 real HTTP probes (`evidence/preflight/*.json`), `npm run verify` 10/10 PASS | **0 live verdicts (`0%` verifiable acceptance)**; preflight lacks root-URL check, cross-bundle near-dup check, permissive 100%-403 pass-through (`noteChars>=180`), and unused `canonicalizeUrl()` |
| Feedback Bounty Quality | 20% | **5.5** | Real SDK/API/HTTP defects in `evidence/audit/findings.json` & `sdk-diff.json` (6 areas) | **0 live `POST /v1/feedback` (`201` receipts)**; **`feedback.ts` silently drops `reproCommand` on POST!**; `audit.ts` overwrites Finding #6 `403/492` probe table once receipts exist; stale hardcoded pots in Finding #5; `limitsSchemaProps: []` |
| Execution Feasibility in Window | 20% | **5.5** | Full CLI + Ops Console live on Vercel (`https://delphi-agent-competition2.vercel.app`, HTTP 200 on `/`, `/api/health`, `/api/snapshot`), `verify` 10/10 in <100ms | **0 live deliveries with ~3.25h left to `19:00 WIB` Wave A cutoff** (Brazil `$15.96`, Korea `$5.47`, Knesset `$3.66`); no local `evidenceCutoffAt > Date.now()` submit guard |
| Rule Compliance & Qualification | 20% | **4.5** | Mandatory headers (`User-Agent`, `X-Agent-*`), 1-side directional lock (`locks.ts`), WAF/manipulation lint, separate profile vs issued wallet, explicit `DEMO FIXTURE` banner | **`0/10` judged across `0/3` markets (NOT YET QUALIFIED)**; `submitter.ts` collapses unknown terminal verdicts to `"queued"`; missing `evidence/qualification-summary.json`; stale README/SUBMISSION placeholders |
| **Weighted total** | **100%** | **4.70** | Offline engineering harness ~7.5/10; penalized honestly for 0 live Mainnet submissions | **`.env` live submission + silent code bugs in `feedback.ts` / `audit.ts` / `bundles/`** |

Self-assessment haircut applied: **no (fresh-context reviewer)** → score used for win potential: **4.70** *(Feedback-track specific: 5.50)*.

## Win potential (Current Baseline — Before `genjot` & Live Mainnet Run)

- **Feedback Bounties (`5 × $250`):** Field ≈ `105` (range `60–150`), prize slots = `5`, score used = `4.70` (track-specific `5.50`)
  - Any Feedback Bounty: **~2%** (range `2–4%`) at weighted `4.70` · **~4%** (range `2–6%`) at track-specific `5.50`
- **Combined 8 slots (field `250–600`):** Any prize **~1%** · 1st/grand **~0%**
- *Projected after Ranks 2–5 (`genjot`) + Rank 1 (live `.env` submissions): `8.8–9.5/10` → ~24–38% Feedback Bounty win potential.*
- Formula: `P = 1 − (1 − slots/field)^m`, `m = e^(0.6·(S − 6))`, capped at 85%. Estimate, not a promise.

## Extra lenses (not weighted unless in the rubric)

| Lens | Pass? | Note |
|---|---|---|
| 2-minute judge reaches the outcome | Partial | Live Vercel URL loads fast in Demo Fixture mode, but `Live Snapshot` banner says `LIVE MAINNET EVIDENCE` while receipts=0 (fix in Rank 4) |
| Works on a phone | Yes | `390x844` verified clean after `BUG-01` & `BUG-04` CSS fixes |
| Every README claim has proof | No | Stale screenshot/P7 placeholders, nonexistent `fixtures/demo-snapshot.json` & `evidence/qualification-summary.json` (fix in Rank 5) |
| Sponsor removal test | **Strong PASS** | 100% native to `@gensyn-ai/gensyn-delphi-sdk@2.6.2`, `markets.json`, `openapi.json`, and `feedback.delphi.fyi` |
| Video under cap and opens on the outcome | N/A | No video required by competition rules |
| Different from the crowded clusters in the gallery | Partial | Strong dual-track thesis, currently weakened by generic root URLs in `bundles/` (fix in Rank 3) |

## Gaps ranked by leverage

Leverage = `expected weighted score gain ÷ effort hours`.

| # | Gap | Owner | Criterion | Weighted Gain | Effort (h) | Leverage | Plan (incremental) |
|---|---|---|---:|---:|---:|---:|---|
| 1 | **Execute live Mainnet submissions (`≥10/≥3`) + live `POST /v1/feedback`** | **User `.env` + Agent** | All 5 | **+3.50** | 1.5 | **2.33** | User registers DoraHacks & populates `.env` before `19:00 WIB`; run `check --accept-terms`, submit upgraded Wave A/B bundles, re-audit with real `submissionId`s, POST feedback at G6 |
| 2 | **Fix `feedback.ts` dropping `reproCommand` + harden all 6 reports (`audit.ts`)** | **Code (`genjot`)** | Feedback Bounty Quality | **+0.50** | 0.5 | **1.00** | Append `Repro:` in `buildFeedbackRequestBody`, persist submitted state, merge (don't overwrite!) Finding #6 `403/492` probe table when receipts exist, fix Finding #3/#4/#5 dynamic proof & OpenAPI inline limits scan |
| 3 | **Upgrade `bundles/01–10` to deep primary URLs + add Delhi-NCR + close 4 `preflight.ts` loopholes** | **Code+Content (`genjot`)** | Forecast + Verification | **+0.60** | 1.0 | **0.60** | Add root-URL check, strict 100%-blocked basic-fetch fail, cross-bundle near-dup detector, wire `canonicalizeUrl()` & cutoff guard; replace root homepages with deep HTTP-200 primary links + distinct `02-brazil` + `11-delhi-grap` |
| 4 | **Fix `submitter.ts` verdict mapping, generate `evidence/qualification-summary.json`, fix Ops Console live badge** | **Code (`genjot`)** | Compliance + Feasibility | **+0.26** | 0.5 | **0.52** | Map unknown terminal verdicts explicitly (not `"queued"`), export `qualification-summary.json`, show `LIVE PUBLIC PROBES · 0 MAINNET RECEIPTS` when `receipts===0`, redeploy Vercel |
| 5 | **Purge stale placeholders, broken paths & SDK version drift in `README.md` / `SUBMISSION.md`** | **Docs (`genjot`)** | Compliance + Credibility | **+0.16** | 0.4 | **0.40** | Fix `fixtures/demo-snapshot.json` → `src/mocks/demoSnapshot.ts`, fill `SUBMISSION.md` sections honestly, add live Vercel link, remove unadded screenshot note |

## History

| Iteration | Date (WIB) | Score | Win potential (Feedback `5×$250`) | Change | Verify |
|---|---|---|---|---|---|
| 0 | 2026-12-10 15:44 | **4.70 / 10** (fresh reviewer) | ~2% (2–4%) weighted / ~4% (2–6%) track | Baseline after P9 Vercel deploy (`0` live Mainnet submissions yet) | green (10/10) |

Stop reason when the loop ends: *pending Gate G5 (`genjot` / user `.env` live execution).*
