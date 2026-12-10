# HACKATHON_STATE — Agent Arena Competition: Evidence Mining (Delphi / Gensyn)

> Memory file for the hackathon-win skill. Every agent reads this first and updates it at the end of every phase and at every gate. Keep it under ~120 lines; details live in the other docs.

| Field | Value |
|---|---|
| Event | Agent Arena Competition: Evidence Mining — https://dorahacks.io/hackathon/delphi-agent-competition2/detail |
| Platform | DoraHacks + Delphi Competition Hub (https://competition.delphi.fyi/) |
| Workspace | `D:\Project\delphi-agent-competition2` |
| GitHub Repo | https://github.com/bagusardin25/DelphiProbe (`main` pushed 2026-12-10 ~17:40 WIB; see `git log`) |
| Live URL | https://delphi-agent-competition2.vercel.app (HTTP 200 public on `/`, `/api/health`, `/api/snapshot` — free static Hobby, `$0`) |
| Lane | sniper (**DEADLINE GUARD: ~30.7h left at 17:19 WIB · HARD CONSTRAINT: `$0` budget**) |
| Deadline | `2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB` |
| Feature freeze | `Fri 11 Dec 15:00 WIB` (Wave A closes `Thu 10 Dec 19:00 WIB`; Wave B closes `Fri 11 Dec 06:59 WIB`) |
| Submit by (D-6h) | `Fri 11 Dec 18:00 WIB` |
| Host capabilities | web y · files y · shell y · browser y · subagents y — last agent: Claude Code (2026-12-10 17:19 WIB) |
| Chosen idea | **`DelphiProbe`** (Merged Idea 1+3, locked) — Precision local-language evidence miner + pre-flight validator + reproducible Feedback Bounty audit engine |
| Current score | **5.90/10** (fresh-context subagent, Iter 1 after live run; Iter 0 was 4.70). Feedback win ≈4.5% once reports are POSTed, 0% before |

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
| P7 Integration | ✅ | `/v1/limits` 200 at 16:51 WIB; terms 2026-11-18 accepted; **11 live submissions, all judged, 8 markets** (`evidence/receipts/`, `evidence/qualification-summary.json`) | 2026-12-10 17:06 |
| P8 Testing | ✅ | `npm run typecheck && npm run verify` **12/12 PASS**; preflight 8 gates PASS on all 11 bundles; `BUGS.md` 0 open P0/P1 | 2026-12-10 17:15 |
| P9 Deploy — G4 | ✅ | Redeployed with live snapshot default (`/`, `/api/health`, `/api/snapshot` 200) + pushed `c24c4fb` | 2026-12-10 17:18 |
| P10 Score — G5 | ✅ | `SCORECARD.md` Iter 1 = 5.90; post-review fixes (gaps 2–4, report corrections) done, not re-scored | 2026-12-10 17:45 |
| P11 Submission — G6 | ✅ | Qualified (11/10 judged, 8/3 markets); **7 feedback reports sent (201) 17:36 WIB**, `?mine=1` = 7; audit-02 draft; DoraHacks Build https://dorahacks.io/build/53957 submitted (Under Review) | 2026-12-10 17:40 |

## Now

- Current phase: **P11 done — monitoring until close** (Claude Code session, 2026-12-10).
- Waiting on: nothing blocking. Read-only re-check at 12:00:40 UTC (`evidence/markets/cutoff-check-20261210T1200Z.*`); if it reproduces a stale `evidenceOpen`, audit-02 becomes `approved` and sending it needs a new user OK.
- Feedback sent 2026-12-10 10:36 UTC after user OK ("Ya, perbaiki + kirim"): ids in `evidence/feedback/submitted.json` (audit-01 `362fe8ad`, 03 `96c112a0`, 04 `39a584a0`, 05 `43a116f5`, 06 `6ab74074`, 07 `8e43be13`, 08 `c95d971b`). `.env` wallet prefix fixed (`Ox`→`0x`) by agent on user OK.
- Live result (receipts in `evidence/receipts/`): 11 submitted 09:55–10:05 UTC, all judged.
  - duplicate (refunded, still counts as judged): Korea `21269bb8`, Knesset `0652a75e`, Brazil-Focus `5fc04d97`, FIDE `72a7d571`, Japan `87ae6bfc`, France `22e12eb7` + `979fa165`.
  - accepted, `below_minimum` ($0): Node.js `c48af4de` + `6eb6397b`, Brazil-ANEEL `705ec22d`, Delhi `41531380`.
  - Qualification met (11 judged / 8 markets), judgment pay $0.00, `settlementUpTo "0"` on all 4 accepted (so $0 at settlement too), 0 opposing-side, strikes 0, duplicateRefundsLeft 3.
- Done: preflight 8 gates; all bundles fact-checked against raw HTML; own `pollSubmission` (SDK `waitForSubmission` throws at once on Retry-After 300 → Finding 7); `receipt`/`refresh` CLI; audit Findings 7 + 8 from live receipts; README/SUBMISSION honest live results; Vercel redeployed; committed + pushed `c24c4fb`.
- Lesson: "known news" is presumed priced — every Wave A/B headline fact was `duplicate`; only niche primary data (index.json, ANEEL flag, CAQM feed) was accepted, and still below the pay minimum.
- Next actions:
  1. After 12:00 UTC: read the cutoff re-check; if audit-02 is reproduced, ask the user before sending it.
  2. Optional (user OK): novel primary-source evidence on still-open markets (Delhi until 01:30 WIB, Node.js/France until 06:59 WIB) — 3 refunded duplicate slots left.
  3. Keep Vercel live through judging; add `HUB\LESSONS.md` entry after close.

## Authorizations (record the user's words and scope)

- Deploy: "deploy oke vercel" — 2026-12-10 — free static preview + production for DelphiProbe Ops Console (`$0` budget; covers `genjot` redeploys)
- Public repo / push: "setelah itu push ke https://github.com/bagusardin25/DelphiProbe.git" — 2026-12-10 — push to `main` (NEVER commit `.env`!)
- DoraHacks registration: completed 2026-12-10 16:33 WIB (`Bagus Ardin Prayoga`, `DelphiProbe`, `0x9eb9...7930`, `bagusardin_`)
- Terms + live Wave A: "Ya, accept + submit" — 2026-12-10 ~16:54 WIB — accept Delphi terms 2026-11-18 (https://delphi.fyi/tos) + live submit 09, 10, 01, 02 (Brazil direction "YES (Recommended)"), 03, 04 ("Sekalian sekarang"). Done 09:55–10:00 UTC.
- Live Wave B: "Ya, submit Wave B" — 2026-12-10 ~17:03 WIB — live submit 07, 08, 11, 05, 06. Done 10:04–10:05 UTC.
- Brazil #3: "Ya, kalau lolos cek" — only if a new fact supports YES; research said data leans NO → skipped.
- Commit + push of live run: covered by the task instruction ("commit & push ke `origin main`") — pushed `c24c4fb` 2026-12-10 17:18 WIB.
- DoraHacks Build: "loh sekalian aja submit ke dorahack" — 2026-12-10 ~18:00 WIB — created BUIDL + agreed DoraHacks Terms of Use / Participant Agreement + Submit for Review. User filled Contact Info themselves. Result: https://dorahacks.io/build/53957 (Under Review).
- `/v1/feedback` (`feedback --send`): "Ya, perbaiki + kirim" — 2026-12-10 ~17:35 WIB — fix `.env` wallet prefix + send the 7 approved reports. Done 10:36 UTC. Any further report (e.g. audit-02) needs a new OK.

## Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-10 | Merged Idea 1+3 → `DelphiProbe` (locked PRD §1); hard `$0` cost constraint; Ops Console approved; Vercel deployed; GitHub pushed; DoraHacks registered | User |

## Blockers and open questions

- None blocking. Open: Feedback POST needs user OK (G6). Settlement payouts unknown until markets resolve.
