# HACKATHON_STATE — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Memory file for the hackathon-win skill. Every agent reads this first and updates it at the end of every phase and at every gate. Keep it under ~120 lines; details live in the other docs.

| Field | Value |
|---|---|
| Event | Agent Arena Competition: Evidence Mining — https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Platform | DoraHacks + Delphi Competition Hub (https://competition.delphi.fyi/) |
| Workspace | `D:\Project\delphi-agent-competition2` |
| GitHub Repo | https://github.com/bagusardin25/DelphiProbe (`main` at `effbee6`; uncommitted P10 fixes locally — see Now) |
| Live URL | https://delphi-agent-competition2.vercel.app (HTTP 200 public on `/`, `/api/health`, `/api/snapshot` — free static Hobby, `$0`) |
| Lane | sniper (**DEADLINE GUARD: ~31.3h left; ~2.3h left to `19:00 WIB` Wave A cutoff · HARD CONSTRAINT: `$0` budget**) |
| Deadline | `2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB` |
| Feature freeze | `Fri 11 Dec 15:00 WIB` (Wave A closes `Thu 10 Dec 19:00 WIB`; Wave B closes `Fri 11 Dec 06:59 WIB`) |
| Submit by (D-6h) | `Fri 11 Dec 18:00 WIB` |
| Host capabilities | web y · files y · shell y · browser y · subagents y — last agent: Antigravity (2026-12-10 16:39 WIB) |
| Chosen idea | **`DelphiProbe`** (Merged Idea 1+3, locked) — Precision local-language evidence miner + pre-flight validator + reproducible Feedback Bounty audit engine |
| Current score | **4.70/10** (fresh reviewer baseline, Iter 0 — re-score pending after live runs) |

## Phase status

Legend: ⬜ todo · ⏳ in progress · 🛑 waiting on user · ✅ done · ⏭ skipped

| Phase | Status | Output | Updated (WIB) |
|---|---|---|---|
| P0 Workspace | ✅ | `HACKATHON_STATE.md`, `AGENTS.md`, `CLAUDE.md` | 2026-12-10 14:04 |
| P1 Rules | ✅ | `COMPETITION_DETAIL.md` | 2026-12-10 14:04 |
| P2 Research | ✅ | `RESEARCH.md` | 2026-12-10 14:04 |
| P3 Ideas — G1 | ✅ | `IDEAS.md` (`gabung 1+3` → `DelphiProbe`) | 2026-12-10 14:12 |
| P4 PRD — G2 | ✅ | `PRD.md` (locked, `$0` constraint), `SUBMISSION.md` v1, `README.md` | 2026-12-10 14:18 |
| P5 Frontend — G3 | ✅ | `FRONTEND_PLAN.md`, Local Ops Console approved | 2026-12-10 14:51 |
| P6 Backend | ✅ | `@gensyn-ai/gensyn-delphi-sdk@2.6.2` CLI, Pre-Flight, Locks, Audit, Feedback, Local API | 2026-12-10 15:03 |
| P7 Integration | ⏳ | `.env` valid (`feedback ?mine=1 -> 200 []`), DoraHacks registered (`16:33 WIB`, wallet `0x9eb9...7930`, waiting ~5–30m `/v1/limits` `404→200` sync); 11 bundles ready (`bundles/01..11`) | 2026-12-10 16:39 |
| P8 Testing | ✅ | `npm run typecheck && npm run verify` **10/10 PASS** (3× E2E from reset); `BUGS.md` 0 open P0/P1 | 2026-12-10 16:01 |
| P9 Deploy — G4 | ✅ | Live public URL https://delphi-agent-competition2.vercel.app (HTTP 200, `$0`) + pushed to GitHub (`effbee6`) | 2026-12-10 15:49 |
| P10 Score — G5 | 🛑 | `SCORECARD.md` (fresh review `4.70/10`); partial Rank 2/4 fixes already coded locally (uncommitted) | 2026-12-10 16:39 |
| P11 Submission — G6 | ⬜ | Final `SUBMISSION.md`, live `POST /v1/feedback` (`201` + `mine.json`) & qualification check | |

## Now

- Current phase: **P7 live sync + P10 `genjot` (Claude Code session, 2026-12-10 16:41 WIB →)**
- Waiting on: `/v1/limits` still `404` at 16:42 WIB (background poll every 2 min); then user OK for `acceptTerms` + live Wave A.
- Done this session (uncommitted):
  - `src/lib/preflight.ts` now 8 gates: + `root_url` (homepage/landing block), strict 100%-blocked-without-attachment fail, `near_duplicate` (same-market shared link or ≥45% 3-shingle Jaccard), `cutoff_guard` (cached `evidenceCutoffAt`). Wired into CLI + submitter (`peerBundles`). `verify` **11/11**.
  - Fact-checked + rewritten with deep HTTP-200 links (raw-HTML grep proof): `03`/`04` Node.js (index.json: v26.14.0 2026-11-30, v26.15.0 2026-12-07), `09` Korea (impeachment PASSED 169-4-3-4 on 2026-12-10 → YES), `10` Knesset (vote 15:30 UTC, JFeed whip 58-50 → YES). All 4 preflight PASS.
  - README/SUBMISSION placeholders, `fixtures/` path, phase jargon removed.
  - Earlier drafts had wrong facts (Korea 151/300 → 150/299; 261 → 269 pages; Node v26.15.0 date). Rule: every note number must be grep-able in linked raw HTML.
- Still blocked by preflight: `01`/`02` Brazil (IBGE links fail basic fetch), `05`/`06` France, `07` FIDE, `08` Japan, `11` Delhi — research subagents running.
- Next actions:
  1. Rewrite Brazil `01`/`02` (distinct facts + links) before **19:00 WIB**; preflight PASS.
  2. When `/v1/limits` = 200: show terms URL, get user OK → `check --accept-terms` → submit Wave A (`09`, `10`, `01`, `02`).
  3. Wave B: FIDE (cutoff 21:00 WIB), Japan (21:59 WIB), Delhi (01:30 WIB), France + Node.js (06:59 WIB).
  4. After receipts: `audit`, `typecheck && verify`, export + build, `vercel --prod --yes`, commit + push, re-score, stop at **G6** before `feedback --send`.

## Authorizations (record the user's words and scope)

- Deploy: "deploy oke vercel" — 2026-12-10 — free static preview + production for DelphiProbe Ops Console (`$0` budget; covers `genjot` redeploys)
- Public repo / push: "setelah itu push ke https://github.com/bagusardin25/DelphiProbe.git" — 2026-12-10 — push to `main` (NEVER commit `.env`!)
- DoraHacks registration: completed 2026-12-10 16:33 WIB (`Bagus Ardin Prayoga`, `DelphiProbe`, `0x9eb9...7930`, `bagusardin_`)
- Terms + live Wave A: "Ya, accept + submit" — 2026-12-10 ~16:54 WIB — accept Delphi terms 2026-11-18 (https://delphi.fyi/tos) + live submit 09, 10, 01, 02 (Brazil direction "YES (Recommended)"), 03, 04 ("Sekalian sekarang"). Done 09:55–10:00 UTC.
- Live Wave B: "Ya, submit Wave B" — 2026-12-10 ~17:03 WIB — live submit 07, 08, 11, 05, 06. Done 10:04–10:05 UTC.
- Brazil #3: "Ya, kalau lolos cek" — only if a new fact supports YES; research said data leans NO → skipped.
- `/v1/feedback` (`feedback --send`): NOT authorized — stop at G6.

## Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-10 | Merged Idea 1+3 → `DelphiProbe` (locked PRD §1); hard `$0` cost constraint; Ops Console approved; Vercel deployed; GitHub pushed; DoraHacks registered | User |

## Blockers and open questions

- Waiting ~5–30 min from `16:33 WIB` for DoraHacks → Delphi `/v1/limits` sync (`404 → 200 OK`).
- Wave A cutoff (`Brazil IPCA $15.96`, `South Korea $5.47`, `Knesset $3.66`) hits at **`Thu 10 Dec 19:00 WIB`** (`12:00 UTC`).
