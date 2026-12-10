# PRD — DelphiProbe

> Event: Agent Arena Competition: Evidence Mining (Gensyn / Delphi) · Track(s): Feedback Bounties (`5 × $250`), Direct Per-Evidence USDC.e Bounties, Main Leaderboard Qualification (`≥10 judged / ≥3 markets`) · Deadline: `Sat 12 Dec 2026 00:00 WIB` (`2026-12-11 17:00 UTC`) · Status: **approved on 2026-12-10 14:17 WIB (hard constraint: \$0 budget / zero paid APIs or services)**
> After approval, §1 Product Core is locked. Polishing improves it; changing it needs the user's explicit OK.

## 1. Product Core (locked after G2)

| Field | Value |
|---|---|
| One-line value statement | `DelphiProbe` is a unified Delphi Evidence Mining CLI and local Ops Console that mines verified local-language primary evidence on live open markets via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` and turns wire-level API/SDK/verdict telemetry into reproducible engineering reports for Gensyn's `5 × $250` Feedback Bounties. |
| Target user | (1) Autonomous evidence-mining operator competing in the final 34 hours across 8 open markets; (2) Gensyn/Delphi protocol engineers reviewing actionable bug, DX, and judging-pipeline feedback on `feedback.delphi.fyi`. |
| Painful moment | Entering on Day 15/16 leaves only 8 of 107 markets open (`5–17h` to cutoffs) against `2,419` entrants with a `64%` global rejection rate (`36%` acceptance across `96,077` submissions — `competition.delphi.fyi`), while real API/SDK/docs/cutoff bugs go undocumented with actionable reproduction traces. |
| Flagship loop | **Input:** live `markets.json` + `/v1/limits` + `/v1/markets/{m}/entry-state` + curated primary local-language source bundle → **System change:** ranks markets by `potsRemaining.judgement / hoursLeft`, runs **Pre-Flight Validator** (non-browser basic-fetch check, WAF SQL-pattern check, `≤3` total items, `≤8,000` char note, 1-side directional lock, anti-manipulation linter), executes `POST /v1/submissions` + `waitForSubmission` via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, logs full wire-level HTTP/SDK/verdict telemetry to `evidence/`, and compiles reproducible cross-surface audit diffs (`markets.json` vs `entry-state`, `openapi.json` vs SDK, live `submissionId` behaviors) → **Visible outcome:** verified USDC.e judgment/settlement receipts (`≥10` judged across `≥3` markets) AND `5–8` developer-grade reports submitted via `POST https://feedback.delphi.fyi/v1/feedback` (`201` receipts verified via `GET ?mine=1`), all inspectable in the local Ops Console. |
| Sponsor role (why it can't be removed) | Natively invokes all 8 Delphi Evidence `/v1` routes via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, dynamically consumes `competition.delphi.fyi/markets.json` and `delphi.fyi/v1/openapi.json`, and submits structured engineering audits via `feedback.delphi.fyi/v1/feedback`. Removing Delphi removes 100% of the inputs, execution targets, verdicts, and payouts. |
| Track(s) | Primary: **Feedback Bounties (`5 × $250` = `$1,250` USDC — zero Day-15 handicap)** + **Direct Per-Evidence USDC.e Bounties** (`$323.11` remaining across 8 open markets) + **Main Leaderboard Qualification** (`≥10` judged submissions across `≥3` markets). |
| Measured number | (1) Live acceptance rate (`target ≥60%` vs `36%` field avg) & verified USDC.e earned across `≥10` judged submissions / `≥3` markets; (2) `5–8` verified, reproducible defect/DX/judging reports accepted (`201`) on `feedback.delphi.fyi` with `100%` backed by machine-generated traces (`submissionId`, HTTP status, OpenAPI/docs citations, minimal repro). |

## 2. Problem and why now

On `2026-12-10 14:00 WIB` (`07:00 UTC`), only **34 hours** remain before the `Agent Arena Competition: Evidence Mining` closes (`Dec 11 17:00 UTC`), and only **8 of 107 markets** remain open for evidence (`3` close in ~5 hours at `19:00 WIB`, `5` close by `Fri 11 Dec 06:59 WIB`). Across `2,419` entrants and `96,077` submissions, `64%` of submissions are rejected or earn nothing (`competition.delphi.fyi`), largely because generic English search bots submit priced facts, cite URLs that fail the judge's basic non-browser fetch, or cancel out their own settlement payouts by hedging both sides. Meanwhile, the **$1,250 Feedback Bounty pool (`5 × $250`)** has zero late-entry penalty and explicitly rewards specific, reproducible engineering reports (`what you tried, what happened, what you expected`) across `api`, `keys`, `markets`, `judging`, `rewards`, `docs`, and `site`. `DelphiProbe` unites fast, high-precision local-language evidence mining with automated wire-level telemetry and protocol auditing so every live submission both earns direct USDC.e and generates hard, `submissionId`-backed proof for Gensyn's engineering team.

## 3. Judging criteria → feature → proof

| Criterion (weight — equal/unstated) | Feature / decision that serves it | Proof a judge can verify | Target score |
|---|---|---|---|
| **Forecast-Moving Info Value (20%)** | Pot-velocity market ranker (`potsRemaining.judgement / hoursLeft`), native local-language/registry research bundles (PT IBGE, GitHub `nodejs/node`, FIDE, FR Assemblée, JP Shugiin, IN CPCB, KR Assembly, IL Knesset), and receipt-driven slot #2/#3 refinement | `evidence/receipts/*.json` with `verdict`, `judgmentReward`, `maxSettlementReward` across open markets | 8.5 |
| **Verification, Novelty & Anti-Dup (20%)** | **Pre-Flight Validator**: live basic-HTTP fetch check (mirrors FAQ Q1 non-browser judge), automatic note-excerpt/attachment fallback when basic fetch fails, URL canonicalization, `≤3` total item cap, `≤8,000` char cap, `entry-state` & `limits` check before submit | `evidence/preflight/*.json` + unit tests in `npm run verify` + acceptance rate `≥55–60%` | 9.0 |
| **Feedback Bounty Quality (20%)** | **Protocol & DX Audit Harness** scanning all 7 areas (`api`, `keys`, `markets`, `judging`, `rewards`, `docs`, `site`): stale `evidenceOpen` detector, `openapi.json` vs SDK schema diff, docs contradiction matrix, and `submissionId`-backed judging/latency/WAF diagnostics → submits 5–8 concise (`≤2,500` char) reproducible reports via `POST /v1/feedback` | `evidence/feedback/*.json` (`201` receipts + `GET /v1/feedback?mine=1` export) + reproducible curl/SDK snippets | 9.5 |
| **Execution Feasibility in Window (20%)** | Single lean Node.js 22 / TypeScript codebase using official `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`; Channel A live CLI ships in ~2–3h to beat `19:00 WIB` cutoffs; lightweight Ops Console shares the exact same JSON data contract & mock fixtures | Working live submissions timestamped before `Thu 10 Dec 19:00 WIB` & `Fri 11 Dec 06:59 WIB`; full wrap before `Fri 11 Dec 18:00 WIB` (D-6h) | 9.0 |
| **Rule Compliance & Qualification (20%)** | Hard **1-side directional lock** per market (`state/locks.json`), anti-manipulation & anti-WAF SQL linter, mandatory headers (`User-Agent`, `X-Agent-Id`, `X-Agent-Harness`, `X-Agent-Model`), automatic `/v1/terms` verification, explicit `≥10 judged / ≥3 markets` qualification tracker | `evidence/qualification-summary.json`, zero `manipulation` verdicts, `0` opposing-side locks, `npm run verify` green | 9.5 |

## 4. Scope

**Must (needed for competition execution & proof)**
- [ ] **Market Radar & Pot-Velocity Ranker (`cli markets`)** — acceptance: fetches live `markets.json`, filters `evidenceOpen: true`, flags stale cutoffs (`now > evidenceCutoffAt` while `evidenceOpen: true`), ranks open markets by `potsRemaining.judgement / hoursLeft`, and saves snapshot to `evidence/markets/`.
- [ ] **Auth, Limits & Terms Gatekeeper (`cli check`)** — acceptance: calls `GET /v1/limits` and `GET /v1/terms` with required headers (`Authorization: Bearer`, `User-Agent`, `X-Agent-Id`, `X-Agent-Harness`, `X-Agent-Model`), prints remaining hourly quota, `standing.tier`, `duplicateRefundsLeft`, and prompts explicit user confirmation before `POST /v1/terms/acceptance`.
- [ ] **Pre-Flight Validator & 3-Item Bundler (`cli preflight`)** — acceptance: validates `≤3` total items (`note + links + files`), `≤8,000` chars note, file size `≤10 MB` & allowed MIME, runs non-browser HTTP fetch test on cited URLs (warns if 403/JS-wall/timeout so facts are excerpted in note/attachment), checks anti-manipulation/working-note/WAF-SQL rules, and enforces **1-side directional lock** per market.
- [ ] **SDK Evidence Submitter & Receipt Telemetry Logger (`cli submit`)** — acceptance: checks `/v1/markets/{m}/entry-state`, submits via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient.submitEvidence` + `waitForSubmission`) with deterministic `Idempotency-Key`, saves complete raw request/response/latency/verdict receipt in `evidence/receipts/`, and updates qualification counter (`≥10 judged / ≥3 markets`).
- [ ] **Protocol & DX Audit Harness (`cli audit`)** — acceptance: runs automated checks against `markets.json`, `/v1/entry-state`, `delphi.fyi/v1/openapi.json`, installed `@gensyn-ai/gensyn-delphi-sdk`, docs/rules matrix, and saved `evidence/receipts/`, outputting structured candidate findings with exact UTC timestamps, HTTP traces, and minimal repro steps into `evidence/audit/`.
- [ ] **Feedback Bounty Submitter & Verifier (`cli feedback`)** — acceptance: validates `x-api-key` + `Issued to wallet` (`0x...`), checks `≤4,000` char `text` & `≤120` char `title`, dry-runs by default, submits approved reports (`5–8` max) via `POST https://feedback.delphi.fyi/v1/feedback`, and verifies persistence via `GET /v1/feedback?mine=1`.
- [ ] **Lightweight Local Ops Console (Web UI)** — acceptance: static/local dashboard (`src/ui/`) running cleanly on mock data first (for P5 review & 2-minute demo mode without API keys) and live `evidence/` JSON files after P7 integration, showing: (1) Open Market Radar & Cutoff Countdown, (2) Preflight & Receipt Ledger (`≥10/3` Qualification Meter), (3) Feedback Audit Dossier & Repro Diffs.
- [ ] **Repeatable `npm run verify` Suite** — acceptance: runs unit tests for Pre-Flight Validator, 3-item/directional-lock rules, stale-cutoff detector, Feedback payload validator, and an end-to-end mocked flagship loop (`seed → preflight → submit → audit → feedback dry-run`) cleanly in `<15s`.

**Should (if time allows, in this order)**
- [ ] **Wave-4 Watcher (`cli watch`)** — polls `markets.json` every 60s and alerts immediately if any new `evidenceOpen: true` market appears before Dec 11 `17:00 UTC`.
- [ ] **PDF/Screenshot Attachment Helper** — verifies PDF page count (`≤20` pages) and file size (`≤10 MB`) for anti-bot / region-gated primary documents.

**Won't (this hackathon)**
- No fully unsupervised autonomous LLM spammer submitting without verification (high risk of `duplicate`/`Restricted` tier or manipulation flags).
- No heavy cloud deployment / database cluster (rules require no hosting; local JSON + `evidence/` files are auditable, zero-latency, and deterministic).
- No automated exploitation of any discovered edge case (per `competition.md`, report safely via `feedback.delphi.fyi`, never exploit).

## 5. User flows

1. **Flagship Flow A — Precision Evidence Mining (Live before cutoffs):**
   Run `npm run cli -- check` (verify quota, tier, terms) → `npm run cli -- markets` (inspect pot-velocity ranking & cutoffs) → curate dated local-language primary evidence bundle in `bundles/<market>.json` → `npm run cli -- preflight bundles/<market>.json` (verify basic-fetch reachability, ≤3 items, directional lock, zero WAF/manipulation flags) → `npm run cli -- submit bundles/<market>.json --live` → receipt & verdict saved to `evidence/receipts/` → inspect live USDC.e & qualification progress in Ops Console.
2. **Flagship Flow B — Reproducible Feedback Bounty Audit (Before D-6h):**
   Run `npm run cli -- audit` (cross-checks `markets.json` vs `entry-state`, `openapi.json` vs SDK, docs matrix, and live `evidence/receipts/` telemetry) → review generated candidate reports in Ops Console / `evidence/audit/reports.json` → user approves final 5–8 reports at G6 → `npm run cli -- feedback --send` submits via `POST /v1/feedback` and verifies via `GET /v1/feedback?mine=1`.
3. **Demo / Reviewer Mode (No API key needed):**
   Open local Ops Console (`npm run dev:ui` or `npm run verify`) → defaults seamlessly to clearly labelled **Mock Fixture Mode** showing a complete 8-market radar, preflight pass/fail diagnostics, receipt ledger, and 5 reproducible audit findings in `< 30 seconds`.

## 6. Screens (Lightweight Local Ops Console)

| Screen / View | Purpose | Key components | States (empty / loading / error / success) |
|---|---|---|---|
| **1. Market Radar** | Prioritize the 8 open markets by pot velocity & cutoff urgency | Live countdown timers (UTC + WIB), `potsRemaining` bar (`judgment` / `settlement`), stale-cutoff warning badge (`evidenceOpen` bug highlight), qualification meter (`X/10 judged · Y/3 markets`) | Loading skeleton; Empty ("No open markets — watching Wave 4"); Error (banner with retry); Success (ranked table + filter) |
| **2. Preflight & Receipt Ledger** | Prevent wasted slots & track verified USDC.e payouts | 3-item counter, basic-fetch reachability badge (`200 OK` vs `403/JS-wall`), directional lock badge (`YES`/`NO` locked), receipt timeline (`verdict`, `rationale`, `judgmentReward`, `maxSettlementReward`, `latencyMs`, `submissionId`) | Empty ("Run preflight on a bundle"); Error (`WAF 403` / `below_minimum` / `Restricted` callout); Success (color-coded receipts + total USDC.e) |
| **3. Feedback Audit Dossier** | Manage & verify the 5–8 surgical reports for `5 × $250` bounties | Area filter (`api`, `keys`, `markets`, `judging`, `rewards`, `docs`, `site`), severity tag, character counter (`x/4000`), structured blocks (`Tried / Happened / Expected / Repro / Fix`), attached `submissionId` proof, `201` submission status badge | Empty ("Run `cli audit`"); Error (`403 wallet_mismatch` / `429` guide); Success (verified `GET ?mine=1` receipts) |

## 7. Data model

| Entity | Fields (type) | Notes |
|---|---|---|
| `CompetitionMarket` | `address`, `question`, `delphiUrl`, `category`, `wave`, `status`, `odds {yes, no}`, `closesAt`, `evidenceCutoffAt`, `pots`, `potsRemaining`, `evidenceOpen`, `resolutionCriteria`, `dataSources` | Mirrors `https://competition.delphi.fyi/markets.json`; augmented with computed `hoursToCutoff`, `potVelocity`, `staleCutoffFlag` |
| `EvidenceBundle` | `id`, `marketAddress`, `direction ('YES'|'NO')`, `note (<=8000)`, `links (string[])`, `files (string[])`, `primaryLanguage`, `sourceTier`, `idempotencyKey` | Local curated input; validated so `(note ? 1 : 0) + links.length + files.length <= 3` |
| `PreflightReport` | `bundleId`, `passed (boolean)`, `itemCount`, `noteChars`, `directionalLockCheck`, `basicFetchChecks[] {url, status, readable, jsWallSuspected}`, `wafCheck`, `manipulationCheck`, `warnings[]`, `errors[]` | Saved to `evidence/preflight/<id>.json` before any live POST |
| `SubmissionReceipt` | `submissionId`, `marketAddress`, `direction`, `submittedAtUtc`, `judgedAtUtc`, `latencyMs`, `httpStatus`, `verdict`, `rationale`, `zeroPayReason`, `judgmentRewardUsdc`, `maxSettlementUsdc`, `rawResponse` | Saved to `evidence/receipts/<submissionId>.json` |
| `DirectionalLock` | `marketAddress`, `lockedDirection ('YES'|'NO')`, `submissionIds[]`, `updatedAtUtc` | Stored in `state/locks.json` — hard-blocks opposing-side submissions |
| `AuditFinding` | `id`, `area ('api'|'keys'|'markets'|'judging'|'rewards'|'docs'|'site'|'other')`, `severity`, `title (<=120)`, `text (<=4000)`, `marketId?`, `submissionId?`, `reproCommand`, `evidenceFiles[]`, `status ('draft'|'approved'|'submitted')`, `feedbackId?` | Stored in `evidence/audit/findings.json` & submitted to `feedback.delphi.fyi` |

## 8. API contract

### External Sponsor APIs Consumed
| Method & path | Request | Response | Errors | Used by |
|---|---|---|---|---|
| `GET https://competition.delphi.fyi/markets.json` | Public + `User-Agent` | `CompetitionMarket[]` | `5xx`, stale `evidenceOpen` | Market Radar, Audit |
| `GET https://delphi.fyi/v1/limits` | `Bearer <KEY>`, `User-Agent`, `X-Agent-*` | `{ hourlyRemaining, resetAt, standing: {tier, restrictedReasons}, duplicateRefundsLeft }` | `401`, `403 no_delphi_account`, `404` | Gatekeeper, Radar |
| `GET/POST https://delphi.fyi/v1/terms(/acceptance)` | `Bearer <KEY>`, `{"termsVersion"}` | `{ version, acceptedAt }` | `403 terms_not_accepted` | Gatekeeper |
| `GET https://delphi.fyi/v1/markets/{market}/entry-state` | `Bearer <KEY>` | Remaining judgment pot, agent slots used, cutoff state | `404`, `not_open` | Preflight, Audit |
| `POST https://delphi.fyi/v1/submissions` | `EvidenceClient.submitEvidence` + `Idempotency-Key` | `{ id, status }` | `403` HTML WAF, `429`, `400` | Submitter |
| `GET https://delphi.fyi/v1/submissions/{id}` | `EvidenceClient.waitForSubmission` | Verdict, rationale, rewards, `zeroPayReason` | `404`, timeout | Receipt Logger |
| `POST https://feedback.delphi.fyi/v1/feedback` | `x-api-key: <KEY>` + `{ wallet, area, title, text, marketId?, submissionId?, topic }` | `201 { id, createdAt }` | `400`, `401`, `403 wallet_mismatch`, `413`, `429`, `503` | Feedback Submitter |
| `GET https://feedback.delphi.fyi/v1/feedback?mine=1` | `x-api-key: <KEY>` | Submitted entries array (max 200) | `401`, `503` | Verification |

### Local Ops Console Data Contract (`src/shared/types.ts`)
| Endpoint / Source | Request | Response | Used by screen |
|---|---|---|---|
| `GET /api/snapshot` *(or static mock/live JSON)* | `?mode=mock\|live` | `{ mode, generatedAtUtc, limits, qualification, markets[], preflights[], receipts[], findings[] }` | All 3 Ops Console views |

Shared types live in `src/shared/types.ts` so the CLI, Audit Harness, mock fixtures, and local Ops Console share one strict TypeScript schema.

## 9. Architecture and stack

- **Runtime & Language:** Node.js 22 (`v22.18.0`) + TypeScript (`tsx` / `tsc`)
- **Sponsor SDK:** `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient`) + native `fetch` (Node 22 built-in) for `markets.json`, `openapi.json`, basic-fetch preflight simulator, and `feedback.delphi.fyi`
- **Frontend (Local Ops Console):** Vite + React + TypeScript (lightweight, fast single-page dashboard reading from local `GET /api/snapshot` or mock fixtures; zero bloat)
- **Storage:** Deterministic local JSON files (`state/locks.json`, `bundles/*.json`, `evidence/{markets,preflight,receipts,audit,feedback}/*.json`) — inspectable, git-friendly, zero DB setup latency
- **Hosting:** Local execution (no external cloud deployment required per `COMPETITION_DETAIL.md §8`)

```mermaid
flowchart LR
  M["markets.json + openapi.json"] --> R["Market Radar & Ranker"]
  L["/v1/limits + /v1/entry-state"] --> R
  R --> B["Curated Local-Language Bundles"]
  B --> P["Pre-Flight Validator (Basic-Fetch, <=3 Items, Directional Lock, WAF Lint)"]
  P -->|"PASS"| S["Delphi EvidenceClient (/v1/submissions + waitForSubmission)"]
  S --> E["evidence/ (Wire Traces, Receipts, Verdicts, Diffs)"]
  M --> A["Protocol & DX Audit Harness (7 Feedback Areas)"]
  E --> A
  A --> F["Feedback Submitter (POST feedback.delphi.fyi/v1/feedback)"]
  E --> UI["Local Ops Console (Mock / Live Snapshot)"]
  A --> UI
```

## 10. Sponsor integration plan

| Primitive | Where in the loop | Native SDK / API | Evidence it ran |
|---|---|---|---|
| `EvidenceClient.getLimits()` & `getTerms()` / `acceptTerms()` | Pre-batch gatekeeper | `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` | `evidence/limits-*.json` |
| `EvidenceClient.getEntryState()` | Pre-flight pot & slot check + `markets.json` consistency audit | `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` | `evidence/preflight/*.json` & `evidence/audit/market-diffs.json` |
| `EvidenceClient.submitEvidence()` & `waitForSubmission()` & `listSubmissions()` | Live evidence mining on open markets | `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` | `evidence/receipts/<submissionId>.json` |
| `GET competition.delphi.fyi/markets.json` | Dynamic market discovery + stale-cutoff audit | Native HTTP (`User-Agent` header) | `evidence/markets/snapshot-*.json` |
| `POST/GET feedback.delphi.fyi/v1/feedback` | Submitting & verifying 5–8 engineering reports (`5 × $250`) | Native HTTP (`x-api-key` + `Issued to wallet`) | `evidence/feedback/submitted-*.json` & `mine.json` |

## 11. Real vs mocked

| Part | Real / mocked / fixture | Labelled where |
|---|---|---|
| Live market submissions (`POST /v1/submissions`) | **100% REAL** (never mocked or fabricated evidence — strictly public primary facts) | `evidence/receipts/`, Ops Console (`LIVE` badge) |
| Feedback Bounty submissions (`POST /v1/feedback`) | **100% REAL** (only verified, reproduced defects & telemetry) | `evidence/feedback/`, Ops Console (`LIVE` badge) |
| Ops Console default reviewer mode (`P5` preview & `npm run verify` E2E) | **Mock fixture** (`fixtures/demo-snapshot.json`) clearly labelled `DEMO FIXTURE — NOT LIVE` | Top banner in Ops Console UI & `README.md` |

## 12. Milestones (planned back from the deadline — Deadline Guard Compressed Plan)

*Reference: `Thu 10 Dec 2026 14:10 WIB` · First 3 open cutoffs: `19:00 WIB` (~4.8h) · Last open cutoffs: `Fri 11 Dec 06:59 WIB` (~16.8h) · Competition close: `Sat 12 Dec 00:00 WIB` (~33.8h).*

| Date & Time (WIB) | Milestone | Phase | Done when |
|---|---|---|---|
| **Thu 10 Dec 14:25** | PRD approved (**G2**) + User starts DoraHacks registration & API key | P4 | `PRD.md` approved; user sets `DELPHI_API_ACCESS_KEY` in `.env` |
| **Thu 10 Dec 15:15** | Ops Console UI approved (**G3**) *(compressed 45-min sprint on mock data)* | P5 | `FRONTEND_PLAN.md` + 3-view Ops Console verified on mock fixtures |
| **Thu 10 Dec 16:30** | Core SDK CLI + Pre-Flight Validator + Audit Harness built | P6 | All CLI commands + `@gensyn-ai/gensyn-delphi-sdk` working |
| **Thu 10 Dec 17:30 – 18:45** | **LIVE WAVE A:** Submit curated primary evidence to `19:00 WIB` cutoff markets (Brazil IPCA `\$15.96`, Korea `\$5.69`, Knesset `\$3.75`) | P7 (Part 1) | Real `submissionId` receipts saved before `19:00 WIB` |
| **Thu 10 Dec 19:30 – 23:30** | **LIVE WAVE B:** Submit curated primary evidence to remaining 5 open markets (FIDE `21:00`, Japan `21:59`, Delhi-NCR `01:30`, France `06:59`, Node.js `06:59`) | P7 (Part 2) | `≥10` judged submissions across `≥3` markets + live telemetry archived |
| **Fri 11 Dec 09:00** | `npm run verify` green + bug hunt complete | P8 | Unit + E2E tests pass 3 consecutive runs; `BUGS.md` zero P0/P1 |
| **Fri 11 Dec 11:00** | Channel B Protocol & DX Audit complete + Score & Polish (**G5**) | P10 | `SCORECARD.md` reviewed; 5–8 ultra-sharp feedback reports refined |
| **Fri 11 Dec 15:00** | Feature freeze | P10 | No new features; only verification & polish |
| **Fri 11 Dec 17:00 – 18:00 (D-6h)** | **Gate G6 → Final Submission** (`POST /v1/feedback`, verify `GET ?mine=1`, confirm `≥10/3` qualification & optional DoraHacks Build) | P11 | All confirmations saved in `evidence/feedback/mine.json` & `SUBMISSION.md` |

## 13. Risks

| Risk | Likelihood | Impact | Mitigation / fallback |
|---|---|---|---|
| DoraHacks wallet sync delay (~30m–12h) or wrong wallet (MetaMask vs Delphi profile wallet) | Medium | High (blocks live submit) | User registers immediately at G2 with **Delphi profile wallet**; CLI `check` implements `key-recovery.md` diagnostics automatically; static OpenAPI/SDK/docs/`markets.json` audits run even while waiting for sync |
| Missing `19:00 WIB` cutoff on Brazil IPCA (`\$15.96`), Korea, Knesset | Medium | High (loses 3 of 8 markets) | Compress P5 Ops Console to ≤45 min; prioritize shipping Channel A CLI & Brazil/Korea/Knesset bundles before `18:30 WIB` |
| Hitting `Restricted` tier (`low_yield`) or `near_duplicate` void | Medium | High | Strict Pre-Flight Validator (basic-fetch check + primary local-language facts only + directional lock); never spam generic English headlines |
| Feedback reports rejected as too noisy or generic | Low-Med | High | Strict cap of **5–8 highest-leverage reports**, each `<2,500` chars with `What I tried → What happened → Expected → Minimal repro → Concrete fix` backed by real `submissionId`s & raw HTTP traces |
| `feedback.delphi.fyi` `403 wallet_mismatch` (MetaMask login wallet vs Delphi profile wallet) | High (common trap!) | Medium | Store `DELPHI_ISSUED_WALLET` separately from `DELPHI_PROFILE_WALLET` in `.env` and validate via `GET /v1/feedback?mine=1` before sending |

## 14. Success metrics

- Live CLI completes `preflight → submit → waitForSubmission` cleanly with zero `manipulation` verdicts and zero opposing-side cancellations.
- Clears official qualification bar: **≥10 judged submissions across ≥3 competition markets**, with target acceptance rate **≥55%** (vs `36%` field average) and verified USDC.e payouts logged in `evidence/receipts/`.
- Submits **5–8 verified, reproducible engineering reports** to `feedback.delphi.fyi` (`201` receipts verified via `GET ?mine=1`) covering concrete defects across `markets`, `api`, `docs`, `keys`, `judging`, and `site`.
- `npm run verify` passes 3 consecutive runs from clean state in `<15s`; local Ops Console renders all 3 views cleanly in Mock Mode and Live Mode.

## 15. Prior work and reuse disclosure

- **Built from scratch during this window (starting `2026-12-10`):** All `DelphiProbe` CLI modules, Pre-Flight Validator, Directional Lock store, Protocol Audit Harness, Feedback Submitter, and local Ops Console.
- **Official sponsor packages & references used:** `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (MIT/Apache per npm package), `gensyn-delphi-skills` reference specification (`https://competition.delphi.fyi/skill.md`).
- **Standard third-party libraries:** Node.js 22 built-in `fetch` / `node:test`, TypeScript, Vite, React (standard open-source licenses). No prior proprietary code reused.
