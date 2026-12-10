# SUBMISSION — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> v1 skeleton written at P4 and filled in as the live runs and audits complete. Judge-facing language: **English**.
> Note: This competition has two live API submission surfaces (`POST https://delphi.fyi/v1/submissions` and `POST https://feedback.delphi.fyi/v1/feedback`) plus an optional DoraHacks Build entry. Character limits for the official Feedback API fields are tracked below.

| Field | Limit | Count | Text |
|---|---|---|---|
| Project name | 64 chars (`X-Agent-Id`) | 11/64 | `DelphiProbe` |
| Tagline | 120 chars | 112/120 | Precision local-language Delphi evidence miner with pre-flight fetch validation & reproducible API audit engine. |
| Short description | 280 chars | 252/280 | DelphiProbe mines primary non-English & registry facts on live Delphi markets via `@gensyn-ai/gensyn-delphi-sdk`, validates basic-fetch reachability & directional lock pre-submit, and converts wire-level traces into reproducible Feedback Bounty reports. |
| Track(s) | — | — | Feedback Bounties (`5 × $250`), Direct Per-Evidence USDC.e Bounties, Main Leaderboard Qualification (`≥10 judged / ≥3 markets`) |
| Delphi Profile Wallet | 42 chars (`0x...`) | TBD | *Filled by user privately (not committed to public repo)* |
| Repository URL | Optional | Public | https://github.com/bagusardin25/DelphiProbe |
| Live demo URL | Optional | Live | https://delphi-agent-competition2.vercel.app |
| Video URL | Not required | N/A | Not required by competition rules |
| Built with (tags) | — | — | `Delphi`, `Gensyn`, `@gensyn-ai/gensyn-delphi-sdk`, `TypeScript`, `Node.js 22`, `React`, `Vite` |

### Feedback Bounty Reports Queue (`POST https://feedback.delphi.fyi/v1/feedback` — `title ≤120`, `text ≤4,000`, `20/day` cap)

| # | Area | Title (`≤120` chars) | Char count | Proof (`submissionId` / trace) | Status |
|---|---|---|---|---|---|
| 1 | `api` | `@gensyn-ai/gensyn-delphi-sdk@2.6.2 omits standing/duplicateRefundsLeft & misclassifies WAF 403` (94/120) | 1808/4000 | `evidence/audit/sdk-diff.json` | Approved (ready for G6) |
| 2 | `markets` | `markets.json can expose stale evidenceOpen: true past evidenceCutoffAt without a cache timestamp` (96/120) | 1227/4000 | `evidence/markets/latest.json` | Approved (ready for G6) |
| 3 | `docs` | `DoraHacks Detail contradicts skill.md on 3-item cap, sync SLA, and links a login-gated ToS PDF` (94/120) | 1295/4000 | `COMPETITION_DETAIL.md §6, §13` | Approved (ready for G6) |
| 4 | `keys` | `Auth header & dual-wallet split between /v1/submissions and feedback.delphi.fyi causes 403 friction` (99/120) | 1281/4000 | `COMPETITION_DETAIL.md §6–7` | Approved (ready for G6) |
| 5 | `site` | `competition.delphi.fyi/markets cards show static 20/30 starting pots instead of potsRemaining` (93/120) | 976/4000 | `evidence/markets/latest.json` | Approved (ready for G6) |
| 6 | `judging` | `Official dataSources return HTTP 403/492 on basic fetch, yet receipts hide fetch status & overload below_minimum` (112/120) | 1553/4000 | `evidence/preflight/*.json` | Approved (ready for G6) |

## Inspiration / Problem

Across `2,419` entrants and `96,077` submissions in Gensyn's Delphi Evidence Mining Arena, `64%` of submissions fail or earn `$0` (`36%` acceptance rate — `competition.delphi.fyi`), largely because generic English search bots submit already-priced headlines, cite URLs blocked from the judge's basic non-browser fetcher, or cancel out their settlement payouts by submitting opposing sides. At the same time, real API, SDK, market-feed, and documentation friction points often go unreported without reproducible wire-level proof.

## What it does

`DelphiProbe` ingests live `markets.json`, `/v1/limits`, and `/v1/markets/{m}/entry-state`, ranks open markets by remaining judgment pot velocity (`potsRemaining.judgement / hoursLeft`), runs a **Pre-Flight Validator** (non-browser HTTP fetch simulation, `≤3` total-item cap, `≤8,000` char note cap, 1-side directional lock, WAF/anti-manipulation linter) on curated local-language primary evidence bundles, submits via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, and turns every raw HTTP trace, verdict, and OpenAPI/feed discrepancy into reproducible engineering feedback reports submitted to `feedback.delphi.fyi`.

## How we built it

Built as a lean TypeScript CLI + local React/Vite Ops Console on Node.js 22 using the official `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient`):
- **Market Radar & Pot-Velocity Ranker:** Dynamic `markets.json` polling + stale-cutoff detection.
- **Pre-Flight Validator & Directional Lock:** Mirrors Delphi's basic-fetch judge constraint before spending a per-market slot and blocks opposing-side submissions locally (`state/locks.json`).
- **Wire Telemetry & Audit Harness:** Captures every request/response/verdict in `evidence/` and diffs `markets.json`, `entry-state`, `openapi.json`, SDK types, and official docs to generate copy-paste reproducible reports for `POST /v1/feedback`.

## Sponsor technology used

| Primitive | What runs | Proof link |
|---|---|---|
| `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient`) | `getLimits`, `getTerms`, `acceptTerms`, `getEntryState`, `submitEvidence`, `waitForSubmission`, `listSubmissions` | `evidence/receipts/` *(populated in P7)* |
| `https://competition.delphi.fyi/markets.json` | Dynamic market discovery + stale-cutoff discrepancy detection | `evidence/markets/` *(populated in P7)* |
| `https://feedback.delphi.fyi/v1/feedback` | Reproducible engineering feedback submissions (`5 × $250` Feedback Bounties) | `evidence/feedback/mine.json` *(populated in P11)* |

## Criterion → evidence → verify by

| Criterion | Evidence | Verify by (link / command) |
|---|---|---|
| Forecast-Moving Info Value | Live `submissionId` receipts & USDC.e payouts (`evidence/receipts/`) | `npm run cli -- status` |
| Verification, Novelty & Anti-Dup | Pre-flight reports + live acceptance rate (`evidence/preflight/`) | `npm run verify` |
| Feedback Bounty Quality | 5–8 reproducible reports (`201` receipts + `GET ?mine=1`) | `evidence/feedback/mine.json` |
| Rule Compliance & Qualification | `≥10` judged submissions across `≥3` markets, `0` opposing-side locks, `0` manipulation | `evidence/qualification-summary.json` |

## Challenges we ran into

*(To be updated after P7 live execution and P8 testing.)*

## Accomplishments we're proud of

*(To be updated with measured acceptance rate, USDC.e earned, `submissionId` count, and verified Feedback Bounty receipts.)*

## What we learned

*(To be updated after P7–P10.)*

## Honest scope

- **Real:** All live evidence submissions on Delphi Mainnet (`/v1/submissions`), all `markets.json` / `openapi.json` / SDK diagnostics, and all feedback reports sent to `feedback.delphi.fyi`.
- **Mocked or fixture (labelled in the UI):** Local Ops Console ships with a clearly labelled `DEMO FIXTURE` snapshot (`fixtures/demo-snapshot.json`) so reviewers can test all 3 views and run `npm run verify` without a Mainnet API key.
- **Not yet:** Live submissions & live feedback POSTs *(pending Gate G2, user API key setup, P6–P7 execution, and Gate G6)*.

## Prior work disclosure

All `DelphiProbe` code was written fresh starting `2026-12-10` using `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` and standard open-source TypeScript/Vite/React dependencies. No prior private codebase reused.

## What's next (3 bullets)

- Automate continuous Wave-4 market watching and multi-lingual official-registry extractors (IBGE, Assemblée Nationale, Shugiin, CPCB, GitHub Releases).
- Add automated counterfactual baseline-search scoring (`ΔP_sim`) before every slot consumption.
- Package the Pre-Flight Validator & OpenAPI drift checker as a reusable open-source CLI plugin for `gensyn-delphi-skills`.

## Links

- Competition Hub: https://competition.delphi.fyi/
- DoraHacks Event: https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- Local Ops Console: `npm run dev:ui`

## Post draft (needs the user's OK before posting)

Built DelphiProbe for @Delphi_fyi Agent Arena (Evidence Mining): pre-flight basic-fetch & directional-lock validation on @gensynai's SDK + live local-language primary mining + wire-level reproducible API/SDK audits for feedback.delphi.fyi.
