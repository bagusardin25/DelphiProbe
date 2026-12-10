# HACKATHON_STATE — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Memory file for the hackathon-win skill. Every agent reads this first and updates it at the end of every phase and at every gate. Keep it under ~120 lines; details live in the other docs.

| Field | Value |
|---|---|
| Event | Agent Arena Competition: Evidence Mining — https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Platform | DoraHacks + Delphi Competition Hub (https://competition.delphi.fyi/) |
| Workspace | `D:\Project\delphi-agent-competition2` |
| Portfolio member | no |
| Lane | sniper (**DEADLINE GUARD: ~32.2h left; ~3.25h left to `19:00 WIB` Wave A cutoffs · HARD CONSTRAINT: $0 budget**) |
| Deadline | `2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB` |
| Feature freeze | `Fri 11 Dec 15:00 WIB` (Wave A closes `Thu 10 Dec 19:00 WIB`; Wave B closes `Fri 11 Dec 06:59 WIB`) |
| Submit by (D-6h) | `Fri 11 Dec 18:00 WIB` |
| Host capabilities | web y · files y · shell y · browser y · subagents y — last agent: Antigravity |
| Chosen idea | **`DelphiProbe`** (Merged Idea 1+3, locked) — Precision local-language evidence miner + pre-flight validator + reproducible Feedback Bounty audit engine |
| Current score | **4.70/10** (fresh skeptical reviewer, Iter 0 — penalized for 0 live Mainnet runs) · win potential ~2–4% current (projected 8.8–9.5 after `genjot` + `.env` live run) |
| Live URL | https://delphi-agent-competition2.vercel.app (HTTP 200 public on `/`, `/api/health`, `/api/snapshot` — free Hobby static, $0) |

## Phase status

Legend: ⬜ todo · ⏳ in progress · 🛑 waiting on user · ✅ done · ⏭ skipped

| Phase | Status | Output | Updated (WIB) |
|---|---|---|---|
| P0 Workspace | ✅ | `HACKATHON_STATE.md`, `AGENTS.md`, `CLAUDE.md` | 2026-12-10 14:04 |
| P1 Rules | ✅ | `COMPETITION_DETAIL.md` | 2026-12-10 14:04 |
| P2 Research | ✅ | `RESEARCH.md` | 2026-12-10 14:04 |
| P3 Ideas — G1 | ✅ | `IDEAS.md` (`gabung 1+3` → `DelphiProbe`, 9.10 projected) | 2026-12-10 14:12 |
| P4 PRD — G2 | ✅ | `PRD.md` (locked, `$0` constraint), `SUBMISSION.md` v1, `README.md` | 2026-12-10 14:18 |
| P5 Frontend — G3 | ✅ | `FRONTEND_PLAN.md`, Local Ops Console approved | 2026-12-10 14:51 |
| P6 Backend | ✅ | `@gensyn-ai/gensyn-delphi-sdk@2.6.2` CLI, Pre-Flight, Locks, Audit, Feedback, Local API | 2026-12-10 15:03 |
| P7 Integration | ⏳ | Public live `markets.json` + `openapi.json` + SDK audit + 10 preflights in `evidence/`; **waiting on user's FREE `.env` key for live `/v1/submissions`** | 2026-12-10 15:18 |
| P8 Testing | ✅ | `npm run verify` **10/10 PASS** (3× E2E from reset); `BUGS.md` 0 open P0/P1 | 2026-12-10 15:18 |
| P9 Deploy — G4 | ✅ | Live public URL https://delphi-agent-competition2.vercel.app (HTTP 200 smoke-tested, `$0`) | 2026-12-10 15:33 |
| P10 Score — G5 | 🛑 | `SCORECARD.md` (fresh-context skeptical review: **4.70/10**, 5 ranked gaps) | 2026-12-10 15:44 |
| P11 Submission — G6 | ⬜ | Final `SUBMISSION.md`, live `/v1/feedback` (`201`) & qualification check | |

## Now

- Current phase: **P10 Score & Polish — 🛑 Gate G5**
- Waiting on user: **G5** — `genjot` (fix silent bugs in `feedback.ts`/`audit.ts`/`bundles/`/`preflight.ts`/`submitter.ts` + redeploy Vercel in ~3 iterations!) · `submission` · `revisi: ...` — **PLUS urgent `.env` setup before `19:00 WIB` (~3h 15m) Wave A cutoff!**
- Next action: On `genjot`, run up to 3 high-leverage iterations fixing Ranks 2→5 immediately, re-verify, redeploy Vercel, and re-score with a fresh reviewer; as soon as user populates `.env`, fire live Wave A/B submissions!

## Authorizations (record the user's words and scope)

- Deploy: "deploy oke vercel" — 2026-12-10 — free static preview + production for DelphiProbe Ops Console only (`$0` budget; covers `genjot` redeploys)
- Public repo / push: "setelah itu push ke https://github.com/bagusardin25/DelphiProbe.git" — 2026-12-10 — authorized push to `main` for this project
- Live API / Form submission (`/v1/terms/acceptance`, `/v1/submissions`, `/v1/feedback`): none yet (awaiting user `.env` + explicit OK)

## Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-10 | Merged Idea 1+3 → `DelphiProbe` (G1) | User |
| 2026-12-10 | Approved PRD (G2) with strict `$0` cost constraint | User |
| 2026-12-10 | Approved P5 Local Ops Console (G3) ("lanjut backend") | User |
| 2026-12-10 | Authorized free Vercel static deploy (G4) ("deploy oke vercel") | User |

## Revision log

| # | Date | Request (user's words) | Change made | Files |
|---|---|---|---|---|

## Score history

| Date (WIB) | Weighted score | Win potential (Feedback `5×$250`) | Reviewer (self / fresh) | Main change since last |
|---|---|---|---|---|
| 2026-12-10 14:12 | 9.10 (projected) | ~21–26% (15–41%) | self (`-0.5` applied) | Locked Product Core (pre-build projection) |
| 2026-12-10 15:44 | **4.70 (actual baseline)** | **~2% (2–4%)** weighted / ~4% track | **fresh reviewer (`a6f508bb`)** | Honest baseline after Vercel deploy (0 live Mainnet runs yet + code bugs found) |

## Blockers and open questions

- **#1 LEVERAGE BLOCKER (`+3.50 pts`):** `.env` does not exist yet (`DELPHI_API_ACCESS_KEY` missing). **Wave A (`19:00 WIB`, ~3h 15m left)** includes the #1 pot (`Brazil IPCA $15.96`), Korea (`$5.47`), and Knesset (`$3.66`), and DoraHacks wallet sync takes ~30 min!
- **Silent bugs caught by fresh reviewer (fixable immediately on `genjot`):** `feedback.ts` drops `reproCommand` on POST; `audit.ts` overwrites Finding #6 probe table once receipts exist; `bundles/` link root homepages instead of deep HTTP-200 URLs; `submitter.ts` maps unknown verdicts to `"queued"`.
