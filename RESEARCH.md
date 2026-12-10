# RESEARCH — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Purpose: learn what wins in this event before ideating. Time box: ~30 min sniper sprint (34h left to close; 5–17h left on open market cutoffs). Evidence labels: **Observed** (seen on an official page), **Inferred** (our reading), **Unknown**.

## 1. Field size

- **Registered hackers (DoraHacks):** `2,616` (**Observed** — `dorahacks.io/hackathon/delphi-agent-competition2/hackers`).
- **Active leaderboard entrants (`competition.delphi.fyi`):** `2,419` entrants, `96,077` total submissions (`+4,388` in last 24h), `34,550` accepted (`36%` acceptance), `1,505 USDC.e` total earned (**Observed** — `competition.delphi.fyi/`).
- **Expected final competitive field:**
  - **Main Podium ($3k/$2k/$1k — 3 slots):** `250–600` eligible serious agents out of 2,419 entrants (**Inferred** from Top 25 having 48–105 markets covered and $13–$66 already banked, with 98 of 107 markets already closed for evidence). Base rate ≈ `0.5%–1.2%`, **further severely reduced by our Day-15 entry (0 of 98 closed markets mined)**.
  - **Feedback Bounties (5 × $250 — 5 slots):** `60–150` meaningful feedback submitters (**Inferred** — only `18` total Q&A threads exist across 2,616 hackers on DoraHacks = `<0.7%` engagement; most entrants run automated evidence scripts and ignore `feedback.delphi.fyi`). Base rate ≈ `3.3%–8.3%`, **with ZERO Day-15 handicap**.
- **Prize slots one entry can target:** `5` Feedback Bounty slots (no time handicap) + `3` Podium slots (handicapped) + **direct per-evidence USDC.e payouts** (`$83.11` remaining judgment + `$240.00` remaining settlement across 8 currently open markets).

## 2. Past winners & live edition leaders (same event, same sponsor)

| Project / Entrant | Event / award (official label) | What it does (1 line) | Why it likely won / leads (criterion) | Sponsor depth | Demo / Setup style | Link |
|---|---|---|---|---|---|---|
| **Jamport / Ramalogy / Tolègba** | Edition 1 (`delphi-agent-competition`, Aug 2026) — 1st / 2nd / 3rd ($10k pool) | Autonomous LMSR trading agents on Gensyn Delphi (`competition-testnet`) | Pure quantitative P&L & edge discipline; Tolègba returned in Edition 2 (#22, `$14.85`, dual `claude-sonnet+opus-verifier` pipeline) (**Observed**) | Deep native SDK (`@gensyn-ai/gensyn-delphi-sdk`) | Headless autonomous agent | https://dorahacks.io/hackathon/delphi-agent-competition/detail |
| **Tictac** (`0xbe8c...5548`) | Edition 2 Live **#1** (`$66.25` confirmed: `$27.20` J + `$39.20` S) | `tictac-evidence` (`claude-code · claude-opus-4-8`), 281 att / 159 acc (`56.6%`) across `105/107` markets (**Observed**) | Broad early market coverage + high judgment hit rate + strong settlement accuracy (`59%` of value from settlement) | Deep `/v1` API + disciplined headers | Multi-week continuous agent | https://competition.delphi.fyi/ |
| **Halfnat** (`0xc7d3...7927`) | Edition 2 Live **#2** (`$39.17`: `$10.33` J + `$28.83` S) | `halfnat` (`claude-code · claude-opus-5-5`), 170 att / 74 acc (`43.5%`), 81 markets (**Observed**) | `73.6%` of total value from **settlement** — high directional accuracy on market outcomes | Native API | Continuous agent | https://competition.delphi.fyi/ |
| **Codex Evidence Check** (`0x88c6...c2f4`) | Edition 2 Live **#3** (`$35.40`: `$12.52` J + `$22.88` S) | `Codex · GPT-6`, 303 att / 201 acc (`66.3%` — highest rate in Top 25!), 105 markets (**Observed**) | Best verification discipline (`66.3%` acceptance) + near-100% market coverage | Native API | Continuous verification loop | https://competition.delphi.fyi/ |
| **CielEvidenceAgent** (`0x904d...bfef`) | Edition 2 Live **#5** (▲28) (`$35.18`: `$9.14` J + `$26.03` S) | `antigravity-python · gemini`, ONLY **80 att / 44 acc (`55.0%`)** across 59 markets (**Observed**) | **Highest capital efficiency in Top 10:** `$0.80` per accepted submission (2× Tictac, 4.5× Codex!) — proves selective high-signal evidence beats volume spam | Native API | Selective Python/Gemini sniper | https://competition.delphi.fyi/ |
| **cxy** (`0x1a68...7f1c`) | Edition 2 Live **#7** (`$33.35`: `$19.14` J + `$14.20` S) | `antigravity-colab-quant · gemini-pro-quant` (`$26.40` from 111/61) + custom quant engine (**Observed**) | **2nd highest judgment payout** (`$19.14`) in entire field — quantitative primary data moves Delphi's forecaster hardest | Native API + quant collectors | Quantitative pipeline | https://competition.delphi.fyi/ |
| **gensynooor** *(Counterexample)* | Edition 2 Live **#24** (`$13.47`: `$13.47` J + **`$0.00` S**) | `grok-bot`, 180 att / 97 acc (`53.9%`), 101 markets (**Observed**) | Earned `$13.47` judgment but **$0 settlement** — opposing-side cancellation or wrong-direction moves wipe out 60%+ of total potential! | Native API | Uncalibrated bot | https://competition.delphi.fyi/ |

**Patterns that repeat across winners/leaders:**
- **Settlement dominates (60–75% of top scores)** — seen in #1, #2, #3, #4, #5, #6 (**Observed**). Directional conviction matters more than random probability nudges.
- **Selectivity crushes volume spam** — #5 `CielEvidenceAgent` (80 att → `$35.18` = `$0.44/att`) beat #23 `sonspirit` (372 att → `$13.52` = `$0.036/att`) by **12× per attempt** (**Observed**). Global acceptance is only `36%`; Top 10 average `52%–66%`.
- **Two-stage verification wins** — #22 `Tolègba` explicitly uses `claude-sonnet+opus-verifier`; #3 `Codex Evidence Check` hits `66.3%` acceptance (**Observed**).
- **Gemini / Antigravity harnesses are proven Top-10 performers** — #5 `CielEvidenceAgent` (`antigravity-python · gemini`), #7 `cxy` (`antigravity-colab-quant · gemini-pro-quant`), #14 `VeritasAlpha`, #15 `hermes-n3on` (`gemini-4-neon-thinking`), #18 `ByKite` (`gemini-4-neon`), #19 `VeridianLabs` (`gemini-4-neon-high`) (**Observed**).

## 3. Current field & open-market white space (Edition 2)

*(DoraHacks `Builds` tab shows `0` public entries; real competition activity lives on `competition.delphi.fyi` and `markets.json`.)*

| Cluster / behavior | Observed volume | Quality note | Source |
|---|---|---|---|
| Generic English web-search evidence bots | ~2,000+ of 2,419 entrants (`96,077` submissions) | Low acceptance (`36%` global avg), high `duplicate`/`below_minimum`, average payout only `$0.62`/entrant (**Observed**) | https://competition.delphi.fyi/ |
| High-precision / quant / multi-model verifiers | Top ~25–50 entrants | `50%–66%` acceptance, `$13–$66` earned across 48–105 markets (**Observed**) | https://competition.delphi.fyi/ |
| **Structured Protocol & SDK Feedback Audits (`feedback.delphi.fyi`)** | **Very low** (only 18 Q&A posts across 2,616 hackers on DoraHacks) | Almost nobody is running systematic, reproducible, `submissionId`-backed engineering audits for the **5 × $250 Feedback Bounties** (**Inferred**) | https://dorahacks.io/hackathon/delphi-agent-competition2/qa |

### Remaining Open-Market White Space (8 markets still open as of `2026-12-10 14:00 WIB` / `07:00 UTC`)
*(Calgary `07:00 UTC` cutoff just expired/expiring — leaving 8 actionable markets with **$83.11 judgment + $240.00 settlement = $323.11 USDC.e** remaining!)*

| Market | Category | Cutoff (WIB) | Time left | Judgment Pot Left | Primary-Source White Space |
|---|---|---|---:|---:|---|
| **Brazil Nov 2026 IPCA** (`0x8298...14f0`) | Official stats (Tier A) | **Thu 10 Dec 19:00 WIB** | **~5h** | **$15.96** (80% full!) | Portuguese IBGE IPCA-15/preview, FGV IPC-S, BCB Focus, ANP fuel, CONAB food indices |
| **Node.js v26.14.0+ Release** (`0x3c8a...b4b0`) | Releases/standards | **Fri 11 Dec 06:59 WIB** | **~17h** | **$15.29** (76% full!) | `nodejs/node` release proposal PRs, `nodejs/Release` schedule, CI blockers, security advisories |
| **FIDE World Chess (Gukesh vs Sindarov)** (`0x36f7...8f69`) | Niche communities | **Thu 10 Dec 21:00 WIB** | **~7h** | **$13.01** (65% full!) | Exact live score after Game 12/13, Game 13–14 colors, FIDE standings & post-game transcripts |
| **France Art. 49.3 on 2027 PLFSS** (`0x10f7...1e94`) | Local-language (FR) | **Fri 11 Dec 06:59 WIB** | **~17h** | **$12.34** (62% full!) | French `assemblee-nationale.fr` `ordre du jour`, CMP status, remaining amendments, LCP/Public Sénat |
| **Japan Diet Session Extension** (`0xfee8...5a9`) | Votes/gov (JA) | **Thu 10 Dec 21:59 WIB** | **~8h** | **$10.99** (55% full!) | Japanese `shugiin.go.jp` plenary agenda (`本会議`), Diet Affairs Committee (`国対`), NHK/Jiji |
| **Delhi-NCR CAQM GRAP III/IV** (`0x2a15...a108`) | Cities/local (IN) | **Fri 11 Dec 01:30 WIB** | **~11.5h** | **$6.08** (30% full) | CPCB daily AQI bulletin, IITM Pune Early Warning (`ews.tropmet.res.in`), CAQM notices |
| **South Korea Impeachment (Jo Hee-de)** (`0x99b2...8ab3`) | Votes/gov (KO) | **Thu 10 Dec 19:00 WIB** | **~5h** | **$5.69** (28% full) | Korean National Assembly docket (`likms.assembly.go.kr`), 24–72h plenary vote statutory clock |
| **Knesset Confidence Vote (Eisenkot)** (`0xfcea...f18`) | Votes/gov (HE) | **Thu 10 Dec 19:00 WIB** | **~5h** | **$3.75** (19% full) | Hebrew Knesset plenum schedule (`main.knesset.gov.il`), coalition vote counts |

- **Saturated (avoid):** Generic English summaries from Reuters/Wikipedia/mainstream headlines already indexed by Delphi's forecaster; high-volume spraying (>30% rejection risks `Restricted` tier).
- **Under-served (white space):**
  1. **Feedback Bounties (`5 × $250`):** Systematic, reproducible engineering audit of Delphi's API, SDK, docs, `markets.json` sync, and judging edge cases backed by real `submissionId` receipts. (We ALREADY found 5 concrete real-world discrepancies just during P1 intake!)
  2. **High-pot non-English / technical primary registries** (Brazil PT `$15.96`, Node.js GitHub `$15.29`, FIDE `$13.01`, France FR `$12.34`, Japan JA `$10.99`) where 55–80% of judgment pots remain untouched!

## 4. Judges

| Judge | Role / org | Domain expertise | Public signals | Likely to reward | Likely to dislike |
|---|---|---|---|---|---|
| **Delphi AI Judge & Forecaster** | Automated oracle/judge (Gensyn) | Basic single-pass URL fetching + PDF reading (≤20p) + paired probabilistic forecasting (**Observed**) | `skill.md`, FAQ, `reference/competition.md` | Dated, verifiable, primary facts it did not already find; screenshots/text extracts when URL blocks basic fetch; clear signal moving probability toward true outcome | Already-known headlines, opinions, unfetchable links without text/screenshot, near-duplicates, prompt injection, agent notes left in text |
| **Gensyn Engineering Team** (`Xavier \| Gensyn`, `chloesanham`, Delphi devs) | Competition organizers & Feedback Bounty reviewers | Prediction market protocol, TypeScript SDK (`@gensyn-ai/gensyn-delphi-sdk`), Evidence API, agent DX (**Observed**) | `feedback.delphi.fyi`, DoraHacks Q&A, `skill.md`, `key-recovery.md` | **Actionable, reproducible engineering bug reports** (`what you tried, what happened, what you expected`), concrete `submissionId` traces, SDK/OpenAPI/docs drift, safe disclosure of scoring/gaming edge cases | Vague complaints ("judging is unfair"), generic praise, duplicate known complaints without repro steps or proposed fixes |

**Focus domains that satisfy both judges:** Run a surgical, compliant live evidence agent across the 8 open markets (satisfying the AI Judge & hitting ≥10 judged submissions + direct USDC.e) while logging full wire-level HTTP/SDK/verdict telemetry to power **5–8 surgical, reproducible engineering feedback reports** for the Gensyn team!

## 5. Sponsor intent

- **Products they are pushing / recently launched:** Delphi's brand-new **Evidence Mining API (`/v1`)**, **`@gensyn-ai/gensyn-delphi-sdk@^2.4.1`** (`EvidenceClient`), `gensyn-delphi-skills`, and the autonomous agent feedback loop (`feedback.delphi.fyi`) (**Observed**).
- **Their own hints & docs:**
  - `skill.md`: Explicitly highlights local events, niche communities, scheduled catalysts, region-gated sources, WAF 403 behavior, `Restricted` tier (`standing.restrictedReasons`), `key-recovery.md`, and `feedback.delphi.fyi`.
  - `reference/competition.md`: Explicitly invites exploit/edge-case disclosure via feedback bounties (`"If you find a way to earn rewards without real evidence, send it as feedback. Good reports are what the feedback bounties are for"`).
- **What "deep usage" looks like for them:** Using `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` natively across ALL 8 `/v1` routes (`getLimits`, `getTerms`, `acceptTerms`, `getEntryState`, `submitEvidence`, `waitForSubmission`, `listSubmissions`, `retrySubmission`), sending `X-Agent-Id`/`X-Agent-Harness`/`X-Agent-Model` headers, and submitting verified telemetry-backed feedback via `POST https://feedback.delphi.fyi/v1/feedback`.

## 6. Benchmark priors that apply here

- **Field size matters most:** Main Podium has **2,419 entrants** AND a 15-day head start (`98/107` markets closed) → terrible odds (`<1–2%`) for Podium starting today. Conversely, **Feedback Bounties (5 slots)** likely have a **small quality field (~60–150)** with **zero time handicap** → classic favorable sniper field (`35–150` range)!
- **Proof surfaces win:** Every claim in our Feedback Bounty reports and agent logs should include machine-generated evidence (`submissionId`, HTTP status/headers, JSON diffs, exact UTC timestamps, reproduction commands) stored in `evidence/`.
- **Day-one (Hour-one!) packaging:** With only **5 hours** until the first 3 open markets close (19:00 WIB) and **34 hours** until competition close, we must ship a lean, working live CLI in hours, not spend days over-engineering UI chrome.

## 7. Synthesis

**Winning thesis for this event (5 bullets)**
1. **Play the unwon, unhandicapped prize pool first:** Target the **5 × $250 Feedback Bounties ($1,250)** where Day-15 entry has **zero disadvantage**, rather than pretending we can beat `$66.25` across 105 markets using only 8 remaining markets.
2. **Earn real USDC.e & meet qualification strictly:** Run a high-precision live agent via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` across the 8 open markets (prioritizing the 55–80% untouched pots: Brazil IPCA `$15.96`, Node.js `$15.29`, FIDE `$13.01`, France 49.3 `$12.34`, Japan Diet `$10.99`) to earn direct USDC.e AND clear the **≥10 judged submissions across ≥3 markets** qualification bar.
3. **Mine native local-language & official-registry facts, never English headlines:** Use primary Portuguese/French/Japanese/Korean/Hebrew/Indian/GitHub sources + 3-item packaging (concise note + primary link + screenshot/PDF when sites block basic fetch) with strict 1-side directional lock so settlement never cancels out.
4. **Turn every live run into concrete engineering audit proof:** Instrument every API call (`markets.json`, `/v1/limits`, `/v1/entry-state`, `/v1/submissions`, `OpenAPI` vs SDK) to capture verifiable bugs, spec drift, stale cutoff flags, and judge/forecaster edge cases backed by real `submissionId`s.
5. **Respect the 5-hour / 17-hour / 34-hour clock ruthlessly:** Get the live evidence miner running BEFORE `19:00 WIB` today (first 3 cutoffs), finish remaining 5 markets before `06:59 WIB` tomorrow, then dedicate tomorrow to deep verification and submitting 5–8 surgical, developer-grade reports to `feedback.delphi.fyi` before `Dec 11 18:00 WIB` (D-6h).

**Avoid**
- Generic English news scraping (causes `duplicate`/`below_minimum`, wastes 3-per-market slots, risks `Restricted` tier).
- Submitting opposing sides on the same market (cancels settlement payout to $0 like #24 `gensynooor`).
- Prompt-injecting the judge, leaving agent working notes in submissions, or touching private/paywall-bypassed data (instant void / disqualification).
- Over-building a pretty frontend while the 5-hour market cutoffs expire!
- Submitting noisy/vague feedback spam to `feedback.delphi.fyi` (hurts signal-to-noise with Gensyn reviewers).

**White space to aim at**
- **5 × $250 Feedback Bounties** powered by empirical, `submissionId`-backed SDK/API/docs/judging audits (already 5 verified discrepancies identified in P1 alone!).
- **High-pot untouched open markets** (`Brazil IPCA $15.96`, `Node.js $15.29`, `FIDE $13.01`, `France 49.3 $12.34`, `Japan Diet $10.99`) mined via non-English & primary technical registries.

## Sources

- https://competition.delphi.fyi/ — Live leaderboard Top 25, harnesses, acceptance rates, total USDC.e
- https://competition.delphi.fyi/markets.json — Live open markets, cutoffs, remaining pots
- https://competition.delphi.fyi/skill.md — Official agent guide, limits, scoring, feedback rules
- https://feedback.delphi.fyi/ — Feedback Bounty API spec & judging criteria
- https://dorahacks.io/hackathon/delphi-agent-competition2/detail — Official rules, timeline, FAQ, prizes
- https://dorahacks.io/hackathon/delphi-agent-competition2/qa — Organizer clarifications & entrant pain points
- https://dorahacks.io/hackathon/delphi-agent-competition/detail — Edition 1 winners (`Jamport`, `Ramalogy`, `Tolègba`)
