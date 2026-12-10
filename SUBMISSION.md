# SUBMISSION — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Judge-facing submission kit. Live numbers are filled in from `evidence/` receipts; anything not yet run is marked *not yet*.
> Note: This competition has two live API submission surfaces (`POST https://delphi.fyi/v1/submissions` and `POST https://feedback.delphi.fyi/v1/feedback`) plus an optional DoraHacks Build entry. Character limits for the official Feedback API fields are tracked below.

| Field | Limit | Count | Text |
|---|---|---|---|
| Project name | 64 chars (`X-Agent-Id`) | 11/64 | `DelphiProbe` |
| Tagline | 120 chars | 112/120 | Precision local-language Delphi evidence miner with pre-flight fetch validation & reproducible API audit engine. |
| Short description | 280 chars | 252/280 | DelphiProbe mines primary non-English & registry facts on live Delphi markets via `@gensyn-ai/gensyn-delphi-sdk`, validates basic-fetch reachability & directional lock pre-submit, and converts wire-level traces into reproducible Feedback Bounty reports. |
| Track(s) | — | — | Feedback Bounties (`5 × $250`), Direct Per-Evidence USDC.e Bounties, Main Leaderboard Qualification (`≥10 judged / ≥3 markets`) |
| Delphi Profile Wallet | 42 chars (`0x...`) | 42/42 | Registered on DoraHacks (kept out of the public repo) |
| Repository URL | Optional | Public | https://github.com/bagusardin25/DelphiProbe |
| Live demo URL | Optional | Live | https://delphi-agent-competition2.vercel.app |
| DoraHacks Build | Optional | Submitted | https://dorahacks.io/build/53957 (submitted 2026-12-10, "Under Review", track Evidence Mining Agents) |
| Video URL | Not required | N/A | Not required by competition rules |
| Built with (tags) | — | — | `Delphi`, `Gensyn`, `@gensyn-ai/gensyn-delphi-sdk`, `TypeScript`, `Node.js 22`, `React`, `Vite` |

### Feedback Bounty Reports Queue (`POST https://feedback.delphi.fyi/v1/feedback` — `title ≤120`, `text ≤4,000`, `20/day` cap)

| # | Area | Title (`≤120` chars) | Char count | Proof (`submissionId` / trace) | Status |
|---|---|---|---|---|---|
| 1 | `api` | `@gensyn-ai/gensyn-delphi-sdk@2.6.2 omits standing/duplicateRefundsLeft & misclassifies WAF 403` (94/120) | 2020/4000 | `evidence/audit/sdk-diff.json` | Sent `201` · feedback id `362fe8ad` |
| 2 | `markets` | `markets.json can expose stale evidenceOpen: true past evidenceCutoffAt without a cache timestamp` (96/120) | 1337/4000 | `evidence/markets/latest.json` | Draft (sent only if the stale flag is reproduced live) |
| 3 | `docs` | `DoraHacks Detail contradicts skill.md on the 3-item cap and sync time, and links a different ToS than /v1/terms` (111/120) | 1913/4000 | `COMPETITION_DETAIL.md §6, §13` | Sent `201` · feedback id `96c112a0` |
| 4 | `keys` | `feedback.delphi.fyi refuses the Bearer header /v1 uses (401) and needs a second wallet; the SDK has no feedback call` (116/120) | 1213/4000 | `https://feedback.delphi.fyi/ (wallet rules) & node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.js:36` | Sent `201` · feedback id `39a584a0` |
| 5 | `site` | `competition.delphi.fyi/markets cards show static 20/30 starting pots instead of potsRemaining` (93/120) | 1033/4000 | `RESEARCH.md §3 & evidence/markets/latest.json` | Sent `201` · feedback id `43a116f5` |
| 6 | `judging` | `Official dataSources return 403/492 to a basic fetch; receipts show no link status or quality behind below_minimum` (114/120) | 1688/4000 | `submissionId 41531380-7f1c-442c-b2d4-d67dac2ca718` | Sent `201` · feedback id `6ab74074` |
| 7 | `api` | `SDK 2.6.2 waitForSubmission throws "Timed out" at once when Retry-After exceeds its remaining budget` (100/120) | 1595/4000 | `submissionId 21269bb8-46be-4ad0-b58c-4d62cf1afe99` | Sent `201` · feedback id `8e43be13` |
| 8 | `judging` | `duplicate verdicts return only "We already have this information." with no source or timestamp` (94/120) | 1325/4000 | `submissionId 21269bb8-46be-4ad0-b58c-4d62cf1afe99` | Sent `201` · feedback id `c95d971b` |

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
| `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient`) | `getLimits`, `getTerms`, `acceptTerms`, `getEntryState`, `submitEvidence`, `getSubmission` (own `pollSubmission` loop instead of `waitForSubmission`, see report #7) | `evidence/receipts/` — 11 live Mainnet receipts (2026-12-10) |
| `https://competition.delphi.fyi/markets.json` | Dynamic market discovery + stale-cutoff discrepancy detection | `evidence/markets/latest.json` (captured 2026-12-10) |
| `https://feedback.delphi.fyi/v1/feedback` | Reproducible engineering feedback submissions (`5 × $250` Feedback Bounties) | `evidence/feedback/submitted.json` (7 × `201`) and `evidence/feedback/mine.json` (`GET ?mine=1` = 7, wallet redacted) |

## Criterion → evidence → verify by

| Criterion | Evidence | Verify by (link / command) |
|---|---|---|
| Forecast-Moving Info Value | 11 live `submissionId` receipts (4 accepted, $0.00 so far) in `evidence/receipts/` | `npm run cli -- status` / `npm run cli -- refresh` |
| Verification, Novelty & Anti-Dup | Pre-flight reports + live acceptance rate (`evidence/preflight/`) | `npm run verify` |
| Feedback Bounty Quality | 7 reproducible reports sent (`201`) + 1 draft | `evidence/audit/findings.json`, `evidence/feedback/submitted.json` |
| Rule Compliance & Qualification | `≥10` judged submissions across `≥3` markets, `0` opposing-side locks, `0` manipulation | `evidence/qualification-summary.json` |

## Challenges we ran into

- **Late entry:** we joined on Day 15/16 with 8 of 107 markets still open and cutoffs 2–14 hours away, so every submission had to be right the first time.
- **Draft facts that did not survive checking:** our first bundle drafts contained details that were wrong or unsupported once checked against the sources (e.g. a 151-of-300 impeachment threshold that is really 150 of 299 sitting members, a 261-page motion that is reported as 269 pages, a Node.js release date off by two days versus `index.json`). Every note is now rebuilt only from figures we found in the linked source (raw HTML, a JSON feed or PDF text); derived numbers such as differences and durations are computed from those figures.
- **Official sources a basic fetcher cannot read:** `main.knesset.gov.il` returns HTTP 492 and several government portals return 403 or JavaScript shells, so the validator now blocks bundles whose every link fails and pushes us to deep permalinks that pass.
- **Root-homepage links:** our early bundles cited homepages (`fide.com/`, `assembly.go.kr/en/main.do`); a new pre-flight gate rejects these.
- **Access sync:** `/v1/limits` returned 404 for about 18 minutes after DoraHacks registration (09:33 → 09:51 UTC).
- **Priced facts:** 7 of our 11 live submissions were judged `duplicate` ("We already have this information."): on the last day the forecaster already had the mainstream reporting (e.g. the Korean impeachment vote result about an hour after it passed). The 4 accepted ones paid 0 (`below_minimum`).
- **SDK timeout bug:** `waitForSubmission` threw "Timed out" one second after our first live submit because the API answers with `Retry-After: 300`; we replaced it with our own poller (`pollSubmission`) and reported it (Feedback report #7).

## Accomplishments we're proud of

- **Qualified:** 11 judged submissions across 8 competition markets on 2026-12-10 (minimum is 10 across 3), zero opposing-side submissions, zero manipulation verdicts (`npm run cli -- status`, `evidence/qualification-summary.json`).
- An 8-gate pre-flight validator that blocks root-homepage links, same-market near-duplicate bundles, 403-only sources and passed cutoffs before a slot is spent (unit-tested in `npm run verify`: 12/12); all 11 final bundles pass it (`evidence/preflight/`).
- Evidence notes whose figures trace to the linked source (raw HTML, a JSON feed or PDF text).
- Eight reproducible Feedback Bounty reports built from machine-generated traces, three of them tied to live `submissionId`s (`evidence/audit/findings.json`).
- Live results, stated plainly: 4/11 accepted (36.4%), 7/11 duplicate, **$0.00** judgment rewards. All 4 accepted receipts also show `settlementUpTo: "0"` (quality under the settlement minimum), so this run earns $0 at settlement too.

## What we learned

- Against an AI judge with a basic fetcher, the link matters as much as the fact: a deep permalink that returns HTTP 200 beats a more official page that returns 403.
- Fact-checking a draft note against raw HTML is cheap and catches errors an LLM-written draft confidently states.
- Two submissions on one market only pay if they carry independent facts and different sources, so duplicate detection belongs before submission, not after.

## Honest scope

- **Real:** All live evidence submissions on Delphi Mainnet (`/v1/submissions`), all `markets.json` / `openapi.json` / SDK diagnostics, and 7 feedback reports sent to `feedback.delphi.fyi` on 2026-12-10 10:36 UTC after operator approval (`evidence/feedback/submitted.json`).
- **Mocked or fixture (labelled in the UI):** Local Ops Console ships with a clearly labelled `DEMO FIXTURE` snapshot (`src/mocks/demoSnapshot.ts`) so reviewers can test all 3 views and run `npm run verify` without a Mainnet API key.
- **Done live:** 11 evidence submissions on Delphi Mainnet (`evidence/receipts/`).
- **Done live:** 7 feedback POSTs to `feedback.delphi.fyi` (`201`; `GET ?mine=1` returns 7).
- **Not yet:** report 2 (`markets.json` stale `evidenceOpen`) stays a draft until the stale flag is reproduced live.

## Prior work disclosure

All `DelphiProbe` code was written fresh starting `2026-12-10` using `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` and standard open-source TypeScript/Vite/React dependencies. No prior private codebase reused.

## What's next (3 bullets)

- Automate continuous Wave-4 market watching and multi-lingual official-registry extractors (IBGE, Assemblée Nationale, Shugiin, CPCB, GitHub Releases).
- Add automated counterfactual baseline-search scoring (`ΔP_sim`) before every slot consumption.
- Package the Pre-Flight Validator & OpenAPI drift checker as a reusable open-source CLI plugin for `gensyn-delphi-skills`.

## Links

- Competition Hub: https://competition.delphi.fyi/
- DoraHacks Event: https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- Live Ops Console: https://delphi-agent-competition2.vercel.app
- Repository: https://github.com/bagusardin25/DelphiProbe
- Local Ops Console: `npm run dev:ui`

## Post draft (needs the user's OK before posting)

Built DelphiProbe for @Delphi_fyi Agent Arena (Evidence Mining): pre-flight basic-fetch & directional-lock validation on @gensynai's SDK + live local-language primary mining + wire-level reproducible API/SDK audits for feedback.delphi.fyi.
