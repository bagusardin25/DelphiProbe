# IDEAS — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Three genuinely different ideas. Scores are **projected** (if executed well within the remaining 34-hour window). Win potential uses the formula in `references/03-ideation-scoring.md` (`scripts/win_potential.py --self`, applying the `-0.5` builder's-bias haircut) with the exact assumptions shown. It is an estimate, not a promise.

**Assumptions:**
- **Time left:** **~34 hours** to competition close (`2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB`), and **only 5–17 hours** until the 8 currently open markets hit `evidenceCutoffAt` (`Thu 10 Dec 19:00 WIB` to `Fri 11 Dec 06:59 WIB`).
- **Field & prize slots:**
  - **Feedback Bounties (`5 × $250`):** `5` prize slots · estimated quality feedback field `60–150` (mid `105`) · **ZERO Day-15 handicap**.
  - **Main Podium (`$3k / $2k / $1k`):** `3` prize slots · estimated competitive active field `250–600` out of `2,419` entrants · **SEVERE Day-15 handicap** (`98/107` markets closed; Top 3 already hold `$35.40–$66.25` with 33 unsettled markets pending).
  - **Direct per-evidence USDC.e payouts:** Separate from `$7,250` pool — `$83.11` remaining judgment + `$240.00` remaining settlement across 8 open markets (no leaderboard rank required).
- **Team:** Solo (`1` wallet).
- **Weights:** Official rules do not state rubric percentages; 5 criteria weighted **equal (`20%` each — unstated)**.

## Comparison

| Criterion (weight) | 🛡️ 1. DelphiPulse (Safe Bet) | 🚀 2. DeltaOracle (Moonshot) | 🎯 3. DelphiAudit (Judge-Sniper) |
|---|---:|---:|---:|
| Forecast-Moving Info Value (20%) | 7.5 | 9.0 | 8.0 |
| Verification, Novelty & Anti-Dup (20%) | 8.5 | 9.0 | 8.5 |
| Feedback Bounty Quality (20%) | 6.0 | 6.5 | 9.5 |
| Execution Feasibility in Window (20%) | 9.5 | 6.5 | 9.0 |
| Rule Compliance & Qualification (20%) | 9.0 | 8.5 | 9.5 |
| **Weighted score (projected)** | **8.10** | **7.90** | **8.90** |
| Win potential — Feedback Bounty (`5 × $250`, field 60–150)* | ~4% (2–6%) *(track S=6.0)* | ~5% (3–8%) *(track S=6.5)* | **~26% (19–41%)** *(track S=9.5; weighted S=8.9 → ~19%, 13–31%)* |
| Win potential — Combined 8 slots (field 250–600, weighted S) | ~5% (3–8%) | ~4% (3–7%) | **~8% (6–13%)** |
| Win potential — 1st / Grand Podium (`$3k`, Day-15 handicap) | <1% *(capped by 8 open mkts)* | ~1% (0–1%) *(needs Wave 4)* | ~1% (1–2%) *(capped by 8 open mkts)* |
| Direct per-evidence USDC.e expectation | ~$5–$15 USDC.e | ~$10–$25 USDC.e | ~$5–$15 USDC.e |
| Build fit | 3h (~9% of 34h) | 10h (tight vs 5h cutoff!) | 4h miner + 10h audit (~41% of 34h) |
| Sponsor removal test | **PASS** (100% built on Delphi `/v1` API) | **PASS** (100% built on Delphi `/v1` + `markets.json`) | **PASS** (uses all 8 `/v1` routes + SDK + `feedback.delphi.fyi`) |
| Main risk | Cannot catch #3 (`$35.40+`) in 8 markets | Might miss 19:00 WIB cutoffs building simulator | Subjective Gensyn review if feedback lacks repro rigor |

*\*Honest note on Win Potential: Feedback Bounty odds use each idea's Feedback-track score (`6.0` / `6.5` / `9.5`, `-0.5` self haircut applied) against `5` slots and `60–150` quality entries; we also show Idea 3's conservative weighted-score estimate (`8.90`, `-0.5` → `~19%`, range `13–31%`). Main Podium 1st-place odds remain `≤1–2%` for ALL ideas unless Gensyn drops a large Wave 4 before close.*

**Recommendation:** **🎯 Idea 3 (`DelphiAudit`)** — Because `98/107` markets are already closed and leaders hold `$35–$66+`, chasing the Main Podium alone is a losing math bet, whereas the **5 × $250 Feedback Bounties** have **zero Day-15 handicap** and an estimated **~19–26% win potential** (up to 41% if the quality field is ~60). `DelphiAudit` STILL runs the fast local-language evidence miner in the first 4 hours to capture real USDC.e across the 8 open markets and clear the `≥10 judged submissions / ≥3 markets` qualification bar, then turns those live `submissionId` traces, SDK findings, and already-discovered spec bugs into 5–8 undeniable engineering reports.

### Merged Decision (G1 Approved — `gabung 1+3` → **`DelphiProbe`**)

Merged Idea 1 (`DelphiPulse`) + Idea 3 (`DelphiAudit`) into **one unified Product Core (`DelphiProbe`)**: a single TypeScript CLI + lightweight local Ops Console built on `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` where fast pot-velocity local-language evidence mining + a **pre-flight basic-fetch/WAF validator** + **receipt-driven slot-2/3 iteration** automatically log wire-level HTTP/SDK/verdict telemetry into `evidence/` to power **5–8 surgical, `submissionId`-backed engineering reports** for `feedback.delphi.fyi`.

| Criterion (20% equal) | Idea 1 | Idea 3 | **Merged: `DelphiProbe`** | Synergy justification |
|---|---:|---:|---:|---|
| Forecast-Moving Info Value | 7.5 | 8.0 | **8.5** | Pot-velocity ranking (`potsRemaining / hoursLeft`) beats 19:00 WIB cutoffs + receipt #1 rationale sharpens slot #2/#3 |
| Verification, Novelty & Anti-Dup | 8.5 | 8.5 | **9.0** | Pre-flight non-browser HTTP fetch & WAF check matches FAQ Q1 before burning a market slot |
| Feedback Bounty Quality | 6.0 | 9.5 | **9.5** | Full 7-area reproducible audit backed by live `submissionId` traces & OpenAPI/SDK/`markets.json` diffs |
| Execution Feasibility in Window | 9.5 | 9.0 | **9.0** | One unified codebase: Channel A live miner auto-produces Channel B audit telemetry (zero duplicate build) |
| Rule Compliance & Qualification | 9.0 | 9.5 | **9.5** | Strict ≥10 judged / ≥3 markets, directional lock, pre-submit anti-manipulation linter, clean headers |
| **Weighted Score (projected)** | **8.10** | **8.90** | **9.10** | **+0.20 over Idea 3, +1.00 over Idea 1** |

- **Updated Win Potential (`win_potential.py --self`, `-0.5` haircut applied):**
  - Feedback Bounties (`5 × $250`, field `60–150`): **~21% (range 15–34%)** at weighted `S=9.10`, or **~26% (range 19–41%)** at Feedback-track `S=9.50`.
  - Combined 8 slots (field `250–600`): **~9% (range 6–14%)** · Main Podium 1st (`$3,000`, Day-15 cap): **~1% (range 1–2%)**.
  - Direct per-evidence USDC.e expectation: **~$8–$20 USDC.e** across the 8 open markets.

---

## 🛡️ Idea 1 — `DelphiPulse`: Precision Local-Language Evidence Sniper (CLI + Ops View)

- **Archetype:** Safe Bet (highest feasibility, fastest to live submission before 19:00 WIB)
- **User & painful moment:** Solo competitor entering on Day 15 with only 5–17 hours before the final 8 open markets close; generic search bots suffer `64%` rejection (`duplicate` / `unverifiable` / `below_minimum`) and risk `Restricted` tier.
- **Flagship loop:** Input `markets.json` + `/v1/limits` + `/v1/markets/{m}/entry-state` → System ranks 8 open markets by `potsRemaining.judgement / hoursLeft`, runs primary local-language/registry fetchers (PT IBGE, GitHub `nodejs/node`, FIDE, FR Assemblée, JP Shugiin, IN CPCB, KR Assembly, IL Knesset), bundles strictly `≤3` items with 1-side directional lock → Visible outcome: live `POST /v1/submissions` + `waitForSubmission` receipts saved in `evidence/` showing accepted verdicts and USDC.e earned.
- **Measured number we can show:** Acceptance rate (`target ≥60%` vs `36%` field avg), total USDC.e earned (judgment + max settlement), `0` opposing-side cancellations, `≥10` judged submissions across `≥3` markets.
- **Sponsor usage:** `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` (`EvidenceClient`: `getLimits`, `getTerms`, `acceptTerms`, `getEntryState`, `submitEvidence`, `waitForSubmission`, `listSubmissions`) + `markets.json`. **Removal test:** PASS — without Delphi's Evidence API, paired forecaster, and competition pots, the entire submission & settlement workflow ceases to exist.
- **Judge fit:** Directly satisfies the automated AI Judge & Forecaster (dated, primary, verifiable facts) and all qualification rules; weak focus on Gensyn's human-reviewed Feedback Bounties.
- **Differentiation vs submitted projects:** Targets untouched non-English / technical primary sources on the 55–80% full judgment pots (`Brazil IPCA $15.96`, `Node.js $15.29`, `FIDE $13.01`, `France $12.34`, `Japan $10.99`) instead of spraying English headlines.
- **Wow moment:** Live receipt stream showing accepted non-English primary-source evidence moving Delphi's forecaster and unlocking USDC.e payouts within minutes on markets where 2,400 bots stalled.
- **Scope for the window:** Must: CLI miner using official SDK, 8-market primary research briefs, strict 3-item bundler, directional lock, receipt logger, minimal local HTML summary. Cut: autonomous scraping cron, counterfactual simulator, deep protocol audit.
- **Build fit:** ~3 hours (of 34h total; ships BEFORE 19:00 WIB first cutoff) · **Risks:** (1) Late-entry math ceiling (~$5–$15 USDC.e won't reach Top 3); mitigation: earn direct USDC.e + submit 2–3 opportunistic feedback notes. (2) DoraHacks wallet sync delay (~30m–12h); mitigation: register immediately before building.

### Scores (projected)

| Criterion | Weight | Score | Reason |
|---|---:|---:|---|
| Forecast-Moving Info Value | 20% | 7.5 | High precision on 8 open markets, but bounded by 98 closed markets and no baseline-delta pre-filter |
| Verification, Novelty & Anti-Dup | 20% | 8.5 | Primary registries + 3-item packaging + strict `entry-state`/`limits` checks |
| Feedback Bounty Quality | 20% | 6.0 | Only opportunistic UX notes, not an engineered reproducible audit |
| Execution Feasibility in Window | 20% | 9.5 | Lean SDK CLI ships in ~3h, comfortably beating the 19:00 WIB first cutoff |
| Rule Compliance & Qualification | 20% | 9.0 | Clean directional lock, headers, idempotency, ≥10 judged across ≥3 markets |

---

## 🚀 Idea 2 — `DeltaOracle`: Counterfactual Forecaster-Simulator & Wave-4 Catalyst Hunter

- **Archetype:** Moonshot (highest technical novelty and per-submission payout ceiling)
- **User & painful moment:** High-efficiency evidence miners (like #5 `CielEvidenceAgent` at `$0.80/acc` and #7 `cxy` at `$19.14` judgment) know that submitting facts the forecaster ALREADY finds wastes 1 of 3 precious market slots and earns `$0` (`duplicate` / `below_minimum`).
- **Flagship loop:** Input open market + `dataSources` + `odds` → System runs Stage-1 **Baseline Forecaster Simulator** (replicating what standard English search returns today) vs Stage-2 **Deep Primary Miner** (PDF tables, official legislative/statistical registries, GitHub PR/CI states), computes simulated counterfactual probability shift `ΔP_sim` and directional conviction, and ONLY submits when `|ΔP_sim| > threshold` AND direction aligns with prior submissions; concurrently polls `markets.json` every 30s to strike any surprise Wave-4 market within seconds of listing → Visible outcome: maximum-impact submissions capturing up to 50% of remaining judgment pots + Wave-4 first-mover hits.
- **Measured number we can show:** Predicted `ΔP_sim` vs actual Delphi judgment reward correlation, `$ per accepted submission` (targeting `≥$0.80/acc`, matching #5), time-to-first-submission on any new market (`<180s`).
- **Sponsor usage:** Full `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` + continuous `markets.json` polling + `/v1/entry-state` pot-velocity tracking + PDF/screenshot multipart uploads. **Removal test:** PASS — specifically models Delphi's paired-forecast judgment formula (`max 50% of remaining pot` + `noise floor` + `netted settlement`).
- **Judge fit:** Maximizes Delphi AI Forecaster delta & settlement accuracy; strong appeal to quant-minded Gensyn engineers if shared, though still secondary on Feedback Bounties.
- **Differentiation vs submitted projects:** Instead of blind submit-and-pray (`36%` field acceptance), simulates Delphi's paired forecaster *before* burning a market slot, plus automates zero-second Wave-4 capture.
- **Wow moment:** Side-by-side counterfactual diff showing what generic search thinks (baseline `P0`) vs. the unpriced primary PDF/registry fact (`P1`), followed by a high-payout Delphi receipt proving the forecaster actually moved.
- **Scope for the window:** Must: two-stage simulator gate, PDF/screenshot Evidence bundler, 30s `markets.json` Wave-4 watcher, full SDK client + directional lock. Cut: multi-agent swarm, web frontend, exhaustive feedback audit.
- **Build fit:** ~10 hours (tight against the 5h `19:00 WIB` cutoff; safer for the 17h `06:59 WIB` cutoffs) · **Risks:** (1) If no Wave 4 launches, total market cap still prevents catching #1–#3; mitigation: harvest max direct USDC.e across the 8 open markets. (2) Building simulator takes too long and misses the 19:00 WIB Brazil IPCA (`$15.96`) cutoff; mitigation: ship basic submission gate first, add simulator for later cutoffs.

### Scores (projected)

| Criterion | Weight | Score | Reason |
|---|---:|---:|---|
| Forecast-Moving Info Value | 20% | 9.0 | Highest per-submission expected value and only design positioned to exploit a surprise Wave 4 |
| Verification, Novelty & Anti-Dup | 20% | 9.0 | Counterfactual baseline check directly prevents priced/duplicate submissions |
| Feedback Bounty Quality | 20% | 6.5 | Good empirical judging telemetry as a byproduct, but not structured for all 7 feedback areas |
| Execution Feasibility in Window | 20% | 6.5 | Tightest build vs. 5-hour Brazil IPCA / Korea / Knesset cutoff |
| Rule Compliance & Qualification | 20% | 8.5 | Solid guardrails, slightly higher moving-parts risk under time pressure |

---

## 🎯 Idea 3 — `DelphiAudit`: Dual-Channel Evidence Miner & Reproducible Protocol Audit Engine

- **Archetype:** Judge-Sniper (best fit to the **unhandicapped 5 × $250 Feedback Bounties** + sponsor intent + direct USDC.e)
- **User & painful moment:** Entering on Day 15/16 makes catching `$35–$66+` across 98 closed markets nearly impossible, while Gensyn explicitly set aside **$1,250 (`5 × $250`)** for *"bug reports, notes on what your agent couldn't do, specific: what you tried, what happened, what you expected"* — and almost nobody out of 2,419 entrants is running a real, SDK-verified, `submissionId`-backed engineering audit!
- **Flagship loop:**
  - **Channel A (Hours 0–6, beating the 19:00 WIB & 06:59 WIB cutoffs):** Runs a clean, local-language primary-source Evidence Miner via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` across the 8 open markets (Brazil IPCA `$15.96`, Node.js `$15.29`, FIDE `$13.01`, France 49.3 `$12.34`, Japan Diet `$10.99`, etc.), hitting `≥10` judged submissions across `≥3` markets, earning direct USDC.e, AND recording full wire-level HTTP/SDK/verdict telemetry in `evidence/`.
  - **Channel B (Hours 6–26, well before Dec 11 18:00 WIB D-6h):** Automated **Protocol & DX Diagnostic Harness** audits all 7 official feedback domains (`api`, `keys`, `markets`, `judging`, `rewards`, `docs`, `site`) — verifying and reproducing already-spotted defects plus new live-run findings (e.g., stale `markets.json` `evidenceOpen: true` past `evidenceCutoffAt` like Calgary `07:00 UTC`; `DoraHacks Detail` "3 files" vs `skill.md` "3 items total" contradiction; `12h` vs `30m` sync docs drift; login-gated Google Drive Competition ToS URL; `/markets` UI omitting `potsRemaining`; `Authorization: Bearer` + profile wallet vs `x-api-key` + `Issued to wallet` auth split; live `openapi.json` vs `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` schema mismatches; live `submissionId`-backed basic-fetch failures on gov/non-English URLs, `below_minimum` opacity, and WAF 403 behavior) — and submits **5–8 crisp, reproducible, engineering-grade reports** via `POST https://feedback.delphi.fyi/v1/feedback`!
- **Measured number we can show:** (1) `≥10` judged live submissions across `≥3` markets + real USDC.e earned; (2) `5–8` verified, reproducible defect/DX/judging reports submitted (`201` receipts + `GET /v1/feedback?mine=1` archive), each backed by exact UTC timestamps, curl/SDK repro commands, `submissionId`s, HTTP responses, and concrete patches/fixes.
- **Sponsor usage:** Uses **100% of Gensyn's sponsor surface** — all 8 Delphi `/v1` routes via `@gensyn-ai/gensyn-delphi-sdk@^2.4.1`, `markets.json`, `openapi.json`, `skill.md`, AND `POST/GET https://feedback.delphi.fyi/v1/feedback`. **Removal test:** PASS — literally built to mine Delphi markets and improve the Delphi protocol/SDK itself.
- **Judge fit:** **Direct bullseye for BOTH judges** — automated AI Judge gets clean, primary-source local-language facts (direct USDC.e + qualification); Gensyn engineers (`Xavier | Gensyn`, Delphi devs) get the highest-signal, reproducible engineering audit in the entire competition for the `5 × $250` Feedback Bounties!
- **Differentiation vs submitted projects:** 99% of entrants are fighting over the last crumbs of 8 markets on a 15-day-old leaderboard. `DelphiAudit` captures the untouched **Feedback Bounty white space** backed by real live `submissionId` proof rather than surface-level complaints.
- **Wow moment:** A crisp audit dossier + live `feedback.delphi.fyi` submissions where every single report includes exact `submissionId`, raw HTTP/SDK diff, OpenAPI/docs contradiction citation, and a copy-paste fix that a Gensyn engineer can merge in 10 minutes.
- **Scope for the window:** Must: (1) SDK Evidence Miner hitting ≥10 judged submissions across ≥3 open markets before cutoffs; (2) Automated API/SDK/OpenAPI/`markets.json` diagnostic audit scripts; (3) Wire-level telemetry logger (`evidence/`); (4) 5–8 surgical feedback reports submitted to `feedback.delphi.fyi` + local audit report viewer. Cut: complex counterfactual ML model, external cloud deploy.
- **Build fit:** ~4 hours for Channel A miner (ships BEFORE `19:00 WIB` cutoff!) + ~10 hours for Channel B diagnostic harness & verified feedback submissions (total ~14h of 34h available, leaving ~20h buffer for settlement/judging receipts & D-6h wrap) · **Risks:** (1) Gensyn reviewers may prefer concise bug reports over long essays; mitigation: cap each report tightly under 2,500 chars with `What I tried → What happened → Expected → Minimal repro → Proposed fix`, max 5–8 highest-leverage reports (no spam). (2) Wallet/API key sync delay could cut into the 19:00 WIB window; mitigation: user registers on DoraHacks & generates key immediately after G1, while Channel B static/OpenAPI/SDK/`markets.json` audits start in parallel immediately!

### Scores (projected)

| Criterion | Weight | Score | Reason |
|---|---:|---:|---|
| Forecast-Moving Info Value | 20% | 8.0 | Clean local-language primary mining across 8 open markets (direct USDC.e + qualification), honest about Day-15 podium cap |
| Verification, Novelty & Anti-Dup | 20% | 8.5 | Strict 3-item packaging, primary registries, wire-level verdict/rationale tracking |
| Feedback Bounty Quality | 20% | 9.5 | Built natively for `5 × $250` bounties across all 7 areas, backed by live `submissionId`s & 5+ already-verified discrepancies |
| Execution Feasibility in Window | 20% | 9.0 | Channel A ships in ~4h for open cutoffs; Channel B has full 34h window until Dec 12 00:00 WIB |
| Rule Compliance & Qualification | 20% | 9.5 | Strictly meets ≥10 judged / ≥3 markets, zero manipulation, non-exploitative disclosure per `competition.md`, clean headers |
