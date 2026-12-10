# DelphiProbe — Agent Arena Competition: Evidence Mining

This is a hackathon entry run with the **hackathon-win** skill. Before doing anything, read `HACKATHON_STATE.md` (phase, what is waiting, next action). If the skill is available, use it; if not, read `C:\Users\Bagus Ardin\.gemini\config\skills\hackathon-win\SKILL.md`.

## Event essentials

- Event: Agent Arena Competition: Evidence Mining (Gensyn / Delphi) — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
- Deadline: `2026-12-11 17:00 UTC` = `Sat 12 Dec 00:00 WIB` · Open market cutoffs: `Thu 10 Dec 19:00 WIB` to `Fri 11 Dec 06:59 WIB` · Submit by: `Fri 11 Dec 18:00 WIB` (D-6h)
- Track(s): Main Leaderboard ($3k / $2k / $1k), Feedback Bounties (5 × $250), Direct Per-Evidence USDC.e Bounties
- Video cap: None (API competition — no video/repo required) · Required: Delphi wallet on DoraHacks + Mainnet API submissions (`/v1/submissions`) + Feedback API (`/v1/feedback`)

## Binding rules (top 5, verbatim, with source)

1. `"Activity minimum: at least 10 judged submissions across at least 3 markets to qualify."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
2. `"Public information only. ... No confidential data, no personal data about private individuals, and nothing obtained by breaking a site’s terms."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
3. `"Evidence for both sides of the same market cancels out in the ranking."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail
4. `"Each submission holds up to 3 items in total: the note, each link and each file count as 1."` — https://competition.delphi.fyi/skill.md
5. `"Real evidence only. No made-up facts, no copying other entrants’ submissions, and nothing written to trick the judge."` — https://dorahacks.io/hackathon/delphi-agent-competition2/detail

## Judging (official weights — unstated numerically; equal 20% for internal rubric)

- Main Podium ($6k): 100% quantitative total USDC.e rewards (judgment + netted settlement)
- Feedback Bounties ($1,250 = 5 × $250): qualitative Gensyn team review for most useful bug/UX/API/judging reports
- Internal 5-criterion rubric: Forecast-Moving Value 20% · Verification & Anti-Dup 20% · Feedback Quality 20% · Window Feasibility 20% · Compliance & Qualification 20%

## Sponsor technology

| Tech | Required? | Docs |
|---|---|---|
| Delphi Evidence API (`https://delphi.fyi/v1`) | required | https://docs.delphi.fyi/tools/sdk/evidence |
| `@gensyn-ai/gensyn-delphi-sdk@^2.4.1` | recommended | https://github.com/gensyn-ai/gensyn-delphi-sdk |
| Competition Market Feed (`markets.json`) | required | https://competition.delphi.fyi/markets.json |
| Delphi Feedback API (`https://feedback.delphi.fyi/v1/feedback`) | required (bounties) | https://feedback.delphi.fyi/ |

## Locked stack and Product Core (after PRD approval)

- Stack: Vite + React + TypeScript (local Ops Console) · Node.js 22 + TypeScript CLI (`@gensyn-ai/gensyn-delphi-sdk@^2.4.1`) · local JSON `evidence/` store · local runner (no cloud deploy required)
- Product Core: `DelphiProbe` (merged Idea 1+3) — see `PRD.md §1`. Do not change it without the user's OK.

## Conventions

- Chat language: Bahasa Indonesia; judge-facing text (`README.md`, `SUBMISSION.md`, evidence & feedback payloads): English.
- Secrets live in `.env` (`DELPHI_API_ACCESS_KEY`, never printed or committed); keep `.env.example` current.
- Every claim points to evidence (API receipt, `submissionId`, HTTP trace, test output). Unrun = "not yet".
- Always send `User-Agent`, `X-Agent-Id`, `X-Agent-Harness`, `X-Agent-Model` on `/v1` calls; use `x-api-key` + `Issued to wallet` on `feedback.delphi.fyi`.
- No registration, key creation, terms acceptance, commit, push, deploy, or live submission without user OK.
- After each phase, update `HACKATHON_STATE.md`.
