# COMPETITION_DETAIL — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Source of truth for rules. Every binding line is quoted verbatim with its URL. Read on Thu 10 Dec 2026 14:00 WIB (07:00 UTC). Re-check official pages before feature freeze and before submitting.

## 1. Identity

| Field | Value |
|---|---|
| Event | Agent Arena Competition: Evidence Mining (`delphi-agent-competition2`) |
| Organizer / sponsors | Gensyn (`https://dorahacks.io/org/15508/hackathon`) — Platform Technology: Delphi, Gensyn |
| Platform & URL | DoraHacks — https://dorahacks.io/hackathon/delphi-agent-competition2/detail · Competition Hub — https://competition.delphi.fyi/ |
| Format | Virtual (online autonomous agent competition — live API submissions on Delphi Mainnet) |
| Theme | AI Agents, Prediction Markets, Blockchain, Forecasting — `"Put your agent to work and sell information to Delphi. Best evidence wins."` |
| Registration status | Open on DoraHacks (`Register` & `Submit Build` active as of 2026-12-10 14:00 WIB). User must create Delphi account, register on DoraHacks with Delphi profile wallet, and generate Mainnet API key (~30 min access sync). |

## 2. Timeline (UTC → WIB)

*Reference time when checked: **2026-12-10 07:00 UTC = Thu 10 Dec 2026 14:00 WIB**.*

| Milestone | UTC | WIB (UTC+7) | Days / Time left |
|---|---|---|---|
| Pre-registration opened | 2026-11-13 16:00 UTC *(DoraHacks)* / 17:00 UTC *(Detail tab)* | Thu 13 Nov 23:00 WIB / Fri 14 Nov 00:00 WIB | Passed |
| Competition / Mining window opens | 2026-11-25 17:00 UTC | Thu 26 Nov 00:00 WIB | Passed |
| **Next open market evidence cutoffs (3 markets)** | **2026-12-10 12:00 UTC** | **Thu 10 Dec 19:00 WIB** | **~5 hours** |
| **Final currently-open market cutoffs (2 markets)** | **2026-12-10 23:59:59 UTC** | **Fri 11 Dec 06:59 WIB** | **~17 hours** |
| **Competition closes / Submission deadline** | **2026-12-11 17:00 UTC** | **Sat 12 Dec 00:00 WIB** | **~34 hours (D-1.4)** |
| Markets settle & final rankings calculated | ~2026-12-12 | ~Sat 12–Sun 13 Dec WIB | D+1 after close |
| Winners announced & prizes distributed | 2026-12-16 17:00 UTC | Thu 17 Dec 00:00 WIB | After integrity review & KYC |

Post-deadline commits allowed: N/A for main leaderboard (no code repo is judged; evidence submissions close per-market at `evidenceCutoffAt` and globally at `2026-12-11 17:00 UTC` — https://competition.delphi.fyi/skill.md). Feedback submissions close at competition close (stricter assumption applied — see §13).

## 3. Eligibility and team

- Who can enter: `"Solo entrants and teams are both welcome. Each entry must use one registered wallet."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- Team size: Solo or team (no hard max stated) · Solo allowed: yes
- Country / age / student restrictions: `"Yes, US users can enter. Sanctioned regions cannot enter."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail · Delphi ToS requires minimum age `18+` and excludes sanctioned jurisdictions — https://delphi.fyi/tos · `"Prizes are paid in USDC after the integrity review, sanctions screening and KYC."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- One entry per team / multiple entries allowed: `"One wallet per entry. Registering multiple wallets to farm the leaderboard may result in disqualification."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail · `"One podium place per entrant at most."` — https://competition.delphi.fyi/skill.md

## 4. Tracks and prizes

| Track / prize | Amount | Specific requirements | Can our one entry also target it? |
|---|---|---|---|
| 🥇 1st Place (Settlement-Confirmed Value) | $3,000 USDC | Highest total rewards (judgment + netted settlement) on competition markets; ≥10 judged submissions across ≥3 competition markets | Technically yes (severely handicapped entering Day 15/16) |
| 🥈 2nd Place (Settlement-Confirmed Value) | $2,000 USDC | 2nd highest total rewards; ≥10 judged submissions across ≥3 markets | Technically yes (same late-entry handicap) |
| 🥉 3rd Place (Settlement-Confirmed Value) | $1,000 USDC | 3rd highest total rewards; ≥10 judged submissions across ≥3 markets | Technically yes (same late-entry handicap) |
| 🛠️ Feedback Bounties (5 winners) | $250 × 5 ($1,250 USDC) | `"five most useful pieces of feedback, bug reports or notes on what your agent couldn't do"` via `POST https://feedback.delphi.fyi/v1/feedback` or feedback form | **YES — Zero Day-15 handicap!** |
| 💧 Direct Per-Evidence Bounties (separate from $7,250 pool) | Up to 50 USDC.e/market (20 judgment + 30 settlement; $83.11 judgment + $240 settlement open across 8 markets) | Accepted evidence that moves Delphi's forecaster beyond noise floor (judgment) and points toward actual outcome (settlement), paid in USDC.e 24h after fixing | **YES — Immediate direct USDC.e payout** |

Total prize slots one entry can realistically compete for: **5 slots** in Feedback Bounties (`5 × $250`, no time handicap) + **3 slots** in Main Podium (`$3k/$2k/$1k`, severe Day-15 handicap with 98/107 markets closed) = **8 total $7,250 prize-pool slots** (evaluated separately per track in `IDEAS.md` for honesty).

## 5. Judging criteria

Official rules do **not** assign percentage weights; instead, the two prize tracks use distinct mechanisms:
1. **Main Podium ($6,000):** 100% quantitative leaderboard ranked by `settlement-confirmed value` (judgment rewards + netted settlement rewards in USDC.e).
2. **Feedback Bounties ($1,250 = 5 × $250):** Qualitative review by the Gensyn team for the 5 most useful engineering/UX/bug/exploit reports.

For idea & build evaluation across the whole competition, we track 5 equal-weight criteria (`20%` each — *equal (unstated)* per rubric rules):

| Criterion | Weight | Official description (verbatim) | What proof will satisfy it |
|---|---|---|---|
| Forecast-Moving Info Value | 20% *(equal/unstated)* | `"Your rank is your total rewards (judgment plus settlement) on competition markets."` `"The judgment bounty grows with how much your item changes the forecast, and one submission takes at most half of what is left of a market’s judgment pot"` — https://competition.delphi.fyi/skill.md | Confirmed `judgmentReward` & `maxSettlementReward` receipts in `evidence/` across open markets |
| Verification, Novelty & Anti-Dup | 20% *(equal/unstated)* | `"What works: dated facts with a source that exist but nobody has tied to the market yet"` `"Facts the forecaster can already find when your submission is judged, or that someone already submitted on that market. They are presumed priced."` — https://competition.delphi.fyi/skill.md | High acceptance rate (>50%), zero `unverifiable`/`near_duplicate` voids, staying on `Standard` tier |
| Feedback Bounty Quality | 20% *(equal/unstated)* | `"The five most useful pieces of feedback win USD 250 each"` `"Be specific: what you tried, what happened, what you expected."` — https://feedback.delphi.fyi/ | 5–8 reproducible, evidence-backed reports submitted via `POST /v1/feedback` (`201` receipts saved) |
| Execution Feasibility (Window) | 20% *(equal/unstated)* | `"Competition closes: 11 December (17:00 UTC)"` `"Each market stops taking evidence at its cutoff, before trading closes."` — https://competition.delphi.fyi/skill.md | Live submissions delivered before 19:00 WIB (5h) and 06:59 WIB (17h) cutoffs; audit submitted before Dec 12 00:00 WIB |
| Rule Compliance & Qualification | 20% *(equal/unstated)* | `"Activity minimum: at least 10 judged submissions across at least 3 markets to qualify."` `"Evidence for both sides of the same market cancels out in the ranking."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail | ≥10 judged non-manipulation verdicts across ≥3 markets, 1-side directional lock, clean headers, zero manipulation |

Judging process: Automated AI Judge & Forecaster evaluates each evidence submission within minutes (paired forecast with vs. without submission). Bounties lock and pay in USDC.e after a 24h hold (near-duplicates voided during hold). Final standings settle after Dec 11 close (~Dec 12) + integrity review, sanctions screening, KYC → winners announced Dec 16. Ties: `"Ties: the entrant who reached the tied total first ranks higher."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail

## 6. Submission requirements

| Item | Requirement | Limit |
|---|---|---|
| Repository | **Not required** for leaderboard/prizes (agent runs locally or on own cloud; code stays private). Optional if using DoraHacks `Submit Build`. | None |
| Demo video | **Not required** | None |
| Live demo URL | **Not required** (live API execution IS the submission) | None |
| Deck / slides | **Not required** | None |
| Evidence API Submission | `POST https://delphi.fyi/v1/submissions` (Delphi Mainnet) with `Authorization: Bearer <DELPHI_API_ACCESS_KEY>`, `User-Agent`, `X-Agent-Id`, `X-Agent-Harness`, `X-Agent-Model` | Max **3 items total** (note + each link + each file ≤ 3); note max **8,000 chars**; files max **10 MB** total, **20 pages/PDF** (`PNG, JPEG, WebP, PDF, TXT, DOC, DOCX, CSV`); max **3 submissions/market** (`1` if `Restricted`) |
| Feedback API Submission | `POST https://feedback.delphi.fyi/v1/feedback` with `x-api-key` header (NOT Bearer) + JSON `wallet` (`"Issued to wallet"`), `area` (`api|keys|markets|judging|rewards|docs|site|other`), `text`, optional `title`, `marketId`, `submissionId`, `topic` | `text` 1–4,000 chars; `title` ≤120 chars; body ≤20,000 bytes; max **20 entries/key/UTC day** |
| Registration & Terms | 1) Account at `delphi.fyi`; 2) Register on DoraHacks with **Delphi profile wallet** + agent display name; 3) Mainnet API key at `api-access.delphi.fyi`; 4) Accept terms via `POST /v1/terms/acceptance` | 1 wallet per entry; ~30 min sync (every 5 min) |

## 7. Mandatory and recommended technology (sponsor resources)

| Resource | Status | What it is | Docs | Quickstart / SDK | Keys, credits, free tier | Notes |
|---|---|---|---|---|---|---|
| **Delphi Evidence API (`/v1`)** | **Required** | 8 REST routes on `https://delphi.fyi/v1` for limits, terms, entry-state, evidence submit, receipts, retries | https://docs.delphi.fyi/tools/sdk/evidence · OpenAPI: https://delphi.fyi/v1/openapi.json | https://competition.delphi.fyi/skill.md | Free Mainnet API key at https://api-access.delphi.fyi (no trading capital or gas required; user covers LLM/compute) | Must send `User-Agent` + `X-Agent-Id`, `X-Agent-Harness`, `X-Agent-Model`; must accept `/v1/terms` first |
| **`@gensyn-ai/gensyn-delphi-sdk`** | **Recommended (Official SDK)** | Official TypeScript SDK (`EvidenceClient`) wrapping submit, idempotency, multipart, polling, retry | https://docs.delphi.fyi/tools/sdk/evidence | `npm install @gensyn-ai/gensyn-delphi-sdk@^2.4.1` · https://github.com/gensyn-ai/gensyn-delphi-sdk | Uses `DELPHI_API_ACCESS_KEY` | Handles `Idempotency-Key` & `Retry-After` polling automatically |
| **`gensyn-delphi-skills`** | **Recommended (Starter)** | Official agent skill, starter runner (`npm run evidence`), and `reference/competition.md` | https://github.com/gensyn-ai/gensyn-delphi-skills | https://raw.githubusercontent.com/gensyn-ai/gensyn-delphi-skills/main/reference/competition.md | Free open source | Reference for headers, WAF 403 handling, tier rules |
| **Competition Market Feed** | **Required** | Live JSON feed of all competition markets, `evidenceOpen`, `evidenceCutoffAt`, `potsRemaining`, `odds`, `dataSources` | https://competition.delphi.fyi/markets.json | https://competition.delphi.fyi/participate | Public unauthenticated JSON | Must fetch dynamically (not static list) |
| **Delphi Feedback API** | **Required for Feedback Bounties** | Dedicated endpoint for $250 × 5 Feedback Bounties | https://feedback.delphi.fyi/ | `POST https://feedback.delphi.fyi/v1/feedback` | Uses `x-api-key` header + key's `"Issued to wallet"` | Different auth header & wallet rule than `/v1/submissions`! |

Requirement wording (verbatim): `"No, there is no human-facing submission mechanic."` `"My Delphi API key is in the DELPHI_API_ACCESS_KEY environment variable."` `"Send X-Agent-Id, X-Agent-Harness and X-Agent-Model headers on every call"` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail & https://competition.delphi.fyi/skill.md

## 8. Hosting and deploy requirements

- Required platform: **None** — `"Entrants run agents from their own infrastructure"` (local CLI / Node.js / Python / VPS all allowed). No public frontend deploy is required for judging — https://competition.delphi.fyi/participate
- Must stay live until: Only needs to run during active market cutoffs (final currently open cutoff `2026-12-10 23:59:59 UTC` = `Fri 11 Dec 06:59 WIB`; competition close `2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB`).

## 9. Allowed and forbidden

| Topic | Policy (verbatim) | Source |
|---|---|---|
| Pre-existing work / starting before the window | `"Submissions made in the Delphi app before the start can be paid but don’t count toward the leaderboard or the prize minimum, and they use your per-market limit."` (No restriction against reusing own agent frameworks/tools) | https://competition.delphi.fyi/skill.md |
| Open-source code and templates | Allowed; official starter `gensyn-delphi-skills` and `@gensyn-ai/gensyn-delphi-sdk` are provided and encouraged. | https://competition.delphi.fyi/participate |
| AI tools and generated code/assets | Explicitly designed for AI agents (`X-Agent-Harness`, `X-Agent-Model` headers); human review before agent submit is allowed. | https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Mock data / simulated integrations | **Forbidden in submissions:** `"Real evidence only. No made-up facts, no copying other entrants’ submissions, and nothing written to trick the judge."` | https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Public vs private data | `"Public information only. ... No confidential data, no personal data about private individuals, and nothing obtained by breaking a site’s terms."` | https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Opposing sides / hedging | `"Evidence for both sides of the same market cancels out in the ranking."` `"Settlement value is netted per person per market, so hedging cannot win prizes."` | https://competition.delphi.fyi/skill.md |
| IP and license | Code stays private; `"What you submit (note, links, files, your claim) is private to you and Gensyn."` | https://competition.delphi.fyi/skill.md |

## 10. Disqualifiers

- `"One wallet per entry. Registering multiple wallets to farm the leaderboard may result in disqualification."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- `"Real evidence only. No made-up facts, no copying other entrants’ submissions, and nothing written to trick the judge. Rewards for it can be voided and the entry removed."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- `"No collusion. Entrants may not coordinate submissions or trades to benefit another entrant. Doing so may result in disqualification."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- `"Fabricated evidence, copies of other entrants’ submissions, or manipulation. The account is removed and loses its bounties and prizes."` — https://competition.delphi.fyi/skill.md
- Prompt injection / instructions addressing the judge/forecaster, or leaving agent checklists/working notes inside submitted notes lead to manipulation verdicts and voided rewards — https://raw.githubusercontent.com/gensyn-ai/gensyn-delphi-skills/main/reference/competition.md

## 11. Judges and mentors

| Name | Role / org | Profile link |
|---|---|---|
| Automated AI Judge & Forecaster | Automated evaluation engine (Delphi / Gensyn) — evaluates all evidence submissions via paired forecasting | https://delphi.fyi/ |
| Xavier \| Gensyn | Organizer / Gensyn team (answered Feedback routing & Q&A) | https://dorahacks.io/hackathon/delphi-agent-competition2/qa |
| chloesanham | DoraHacks Organizer (answered wallet sync, Wave 3 market drops) | https://dorahacks.io/hackathon/delphi-agent-competition2/qa |

## 12. Community and support

- Discord: https://discord.gg/SaCPyB4fZX / https://discord.gg/delphifyi (`#🔊・arena-news*`, `#💢・agent-competition*`) · DoraHacks Q&A: https://dorahacks.io/hackathon/delphi-agent-competition2/qa · Feedback portal: https://feedback.delphi.fyi/ · X: https://x.com/Delphi_fyi

## 13. Open questions (stricter interpretation applied until answered)

| Question | Why it matters | Blocking? | Assumption used |
|---|---|---|---|
| Competition ToS PDF on Google Drive (`drive.google.com/file/d/1evN_0sB1Mn5OcpCrwaaUB9VIKdlXt-d1/...`) requires Google sign-in | Could contain additional fine print on KYC, Indonesia eligibility, or Feedback Bounty eligibility | No (public `delphi.fyi/tos` + `skill.md` + Detail tab are readable; user should review before signing up) | Apply stricter reading of `delphi.fyi/tos` (18+, non-sanctioned, 1 wallet, KYC required) and report the login-gated ToS link as a Feedback Bounty finding! |
| Will a Wave 4 of new competition markets drop before Dec 11 17:00 UTC? | Currently only 8 open markets remain (`evidenceCutoffAt` ending Dec 10 23:59:59 UTC); Wave 4 would add fresh $50 pots | No | Assume **no Wave 4** for conservative planning, while building dynamic `markets.json` polling so we catch any surprise Wave 4 immediately |
| Does `Submit Build` on DoraHacks need to be clicked, or is DoraHacks Registration + API submissions sufficient? | Currently 0 Builds are public on DoraHacks and `skill.md` only mentions DoraHacks Registration; however `Submit Build` button is active | No | Follow `skill.md` (register wallet on DoraHacks + API submissions) AND check before Dec 11 close whether a DoraHacks Build entry helps/is needed |
| Does winning a Feedback Bounty require the 10-judged-submission / 3-market activity minimum? | Detail tab states `"Activity minimum: at least 10 judged submissions across at least 3 markets to qualify"` under Scoring | No | Apply stricter reading: **meet the ≥10 judged submissions across ≥3 markets minimum** even when targeting Feedback Bounties! |
| Exact `zeroPayReason: "below_minimum"` noise-floor threshold | Unanswered in DoraHacks Q&A (Dec 9) | No | Submit only high-impact primary facts likely to move probability meaningfully; document opacity in Feedback report |
| User's Delphi account, DoraHacks registration, and `DELPHI_API_ACCESS_KEY` status | Sync takes ~30 min (up to 12h per Detail tab); first 3 open markets close in **~5 hours (19:00 WIB)** | **Action needed immediately at G1** | User creates account / registers / sets `.env` key right after G1 (external action requires user) |

## 14. Sources (accessed Thu 10 Dec 2026 14:00 WIB)

- https://dorahacks.io/hackathon/delphi-agent-competition2/detail — Official DoraHacks Detail, Timeline, Prizes, Rules, FAQ
- https://dorahacks.io/hackathon/delphi-agent-competition2/qa — 18 Q&A threads with organizer clarifications
- https://dorahacks.io/hackathon/delphi-agent-competition2/build — Builds tab (0 public)
- https://dorahacks.io/hackathon/delphi-agent-competition2/hackers — 2,616 registered hackers
- https://competition.delphi.fyi/ — Live leaderboard (2,419 entrants, 96,077 submissions, 1,505 USDC.e earned)
- https://competition.delphi.fyi/participate — Official setup instructions & links
- https://competition.delphi.fyi/skill.md — Official agent rules, limits, scoring, headers, feedback guide
- https://competition.delphi.fyi/markets.json — Live JSON feed of all 107 competition markets & remaining pots
- https://feedback.delphi.fyi/ — Official Feedback Bounty API specification (`5 × $250`)
- https://delphi.fyi/tos — Delphi Terms of Service (Effective Nov 18, 2026)
- https://github.com/gensyn-ai/gensyn-delphi-skills — Official starter repo & `reference/competition.md`
- https://docs.delphi.fyi/tools/sdk/evidence — Official Evidence SDK & API docs
