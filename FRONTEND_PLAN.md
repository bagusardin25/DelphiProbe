# FRONTEND_PLAN — DelphiProbe

> Written before building the UI. Sources: category leader research (Stripe Dashboard, Linear, Vercel Observability, Postmark/Resend API Logs), user taste profile (`references/04-frontend-playbook.md §2`), and `PRD.md §5-8`.

## 1. Art direction

- **Concept in one sentence:** A calm, high-precision Swiss/Stripe-grade telemetry workbench for live prediction-market evidence mining and reproducible API defect auditing.
- **Personality (3 words):** Clinical · Restrained · Verifiable
- **Why it fits this product and these judges:** Gensyn engineers (`Xavier | Gensyn`, Delphi SDK devs) and analytical judges live inside API logs, OpenAPI diffs, and clean developer consoles. A bright, paper-crisp control room with tabular monospace figures, explicit `DEMO FIXTURE` vs `LIVE` status provenance, and immediate visibility into open market pots, preflight gates, and `201` feedback receipts communicates senior engineering rigor in under 10 seconds.
- **Anti-goals (what it must not look like):** No dark navy with neon glows, no background cyber-grids, no purple-to-blue gradients, no glassmorphism blur cards, no emoji icons, no "Revolutionize X with AI" marketing hero, no 3 identical feature cards, no lorem ipsum.

## 2. References

| Reference (link) | What we take | What we do not take |
|---|---|---|
| **Stripe Developers / Workbench** (`https://dashboard.stripe.com/`) | Warm-white canvas (`#FAFAF9`), pure white `1px`-bordered panels, tabular monospace HTTP status/ID badges, split request-vs-receipt inspection | Dense billing navigation sidebar or multi-level sub-menus |
| **Linear** (`https://linear.app/`) | Tight keyboard-first row rhythm, restrained single accent, crisp 13–14px UI hierarchy, subtle status dots instead of noisy banners | Dark-mode-default obsidian theme |
| **Vercel Observability / Logs** (`https://vercel.com/docs/observability`) | Scannable chronological log rows with latency pills, clean monospace diff blocks, clear filter pills (`area`, `status`) | Heavy real-time streaming charts that distract from actionable receipts |
| **Resend API Logs** (`https://resend.com/`) | Uncluttered detail drawer showing exact JSON payloads and copyable `curl` reproduction commands | Marketing illustrations |

## 3. Design tokens

| Token | Value | Use |
|---|---|---|
| Background / surface | `--bg: #FAFAF9` · `--surface: #FFFFFF` · `--surface-subtle: #F4F4F2` | Page canvas, cards/tables, code/metadata wells |
| Border | `--border: #E5E5E2` · `--border-strong: #D0D0CB` | `1px` crisp dividers, table rules, focus bounds |
| Text primary / secondary / muted | `--ink-1: #141413` · `--ink-2: #52514E` · `--ink-3: #83827D` | Headings & data, supporting labels, timestamps/captions |
| Accent (one) | `--accent: #1D4ED8` · `--accent-soft: #EFF6FF` · `--accent-border: #BFDBFE` | Active tab indicator, primary interactive action, selected row ring |
| Success / warning / danger | `--ok: #15803D` (`#F0FDF4`) · `--warn: #B45309` (`#FFFBEB`) · `--err: #B91C1C` (`#FEF2F2`) | Semantic status pills ONLY (`PASS`/`Accepted`, cutoff warning, `FAIL`/stale-bug/lock block) |
| Font display / body / mono | `Inter, ui-sans-serif, system-ui, sans-serif` · `JetBrains Mono, ui-monospace, SFMono-Regular, monospace` | Crisp editorial sans for UI + tabular mono (`tabular-nums`) for USDC.e, UTC/WIB times, `submissionId`, HTTP codes |
| Type scale | `20px` title · `15px` section · `13.5px` body/table · `12px` labels/mono · `11px` uppercase eyebrows (`0.06em` tracking) | Tight developer-tool density with clean breathing room |
| Spacing scale | `4, 8, 12, 16, 20, 24, 32px` | `20–24px` card padding, `12px` compact row padding, `1200px` max content width |
| Radius / shadow | `--r-sm: 6px` · `--r-md: 10px` · `--shadow-xs: 0 1px 2px rgba(20,20,19,0.04)` | Subtle precision edges; no floating drop-shadow theatrics |

## 4. Screens and states

Single cohesive workbench shell with a fixed-height top bar (brand mark, `DEMO FIXTURE` / `LIVE` mode pill, qualification meter `X/10 judged · Y/3 markets`, competition close countdown in UTC & WIB, and state-preview switcher for reviewer testing) + 3 primary views matching `PRD.md §6`:

| Screen | Layout sketch (words) | Primary action | Empty | Loading | Error | Success |
|---|---|---|---|---|---|---|
| **1. Market Radar** *(default flagship view)* | Top 4-metric KPI strip (Open Pots Left, Qualification Progress, Acceptance Rate, Feedback Ready) → Ranked 8-market table sorted by pot velocity (`$/h`) with inline stale-cutoff bug badge, cutoff countdown (WIB + UTC), judgment/settlement pot bars, directional lock pill, and expandable primary-source brief | Inspect market & trigger simulated/live Pre-Flight check | "No open competition markets (`evidenceOpen: false`). Wave-4 watcher standing by." + manual refresh | Shimmer skeleton KPIs & 6 table rows (180ms realistic delay) | Inline recovery banner with exact HTTP status + `Retry fetch` button | Ranked table with live pot velocity, stale-cutoff highlight (`Calgary`), and 1-click jump to Preflight |
| **2. Preflight & Receipt Ledger** | Two-column split (stacks on mobile): Left = interactive **Pre-Flight Validator** checking a curated evidence bundle (`≤3` items, `≤8,000` chars, non-browser basic-fetch reachability test, WAF SQL lint, 1-side directional lock); Right = chronological **Receipt Ledger** (`submissionId`, `verdict`, `rationale`, `judgmentReward`, `maxSettlement`, `latencyMs`) | Run Pre-Flight check on any bundle & inspect gate pass/fail breakdown | "No submissions yet. Run `npm run cli -- preflight` on a bundle." | Step progress indicator (Items → Basic-Fetch → Lock → WAF) | Explicit gate-fail card (`403 WAF` / `JS-Wall` / `Opposing-Side Lock Blocked`) with exact fix instruction | Green `READY TO SUBMIT` gate + verified receipt list with USDC.e totals |
| **3. Feedback Audit Dossier** | Area filter pills (`all`, `markets`, `docs`, `keys`, `site`, `api`, `judging`) + master-detail split: Left = prioritized queue of 5–8 findings with severity, area, char count (`x/4000`), and status (`draft`/`approved`/`201 submitted`); Right = full structured engineering report (`What I tried / What happened / Expected / Minimal repro / Proposed fix`) + copyable `curl` snippet + attached `submissionId` proof | Inspect & copy/verify exact `POST /v1/feedback` payload before G6 submission | "Run `npm run cli -- audit` to scan `markets.json`, `openapi.json`, SDK, and receipts." | Skeleton cards while audit diffs load | Inline `403 wallet_mismatch` / `429` recovery helper | Clean 6-report dossier showing `≤4,000` char budgets, `title ≤120`, and verified proof references |

## 5. Components

| Component | Variants | Built from |
|---|---|---|
| `TopHeader` | `mock` / `live` provenance badge, countdown, state simulator (`Normal`, `Loading`, `Empty`, `Error`) | Custom semantic `<header>` + crisp 1.5px stroke SVG icons |
| `KpiStrip` | 4-column metric bar (`tabular-nums`, compact sublabel) | Custom CSS Grid |
| `MarketRadarView` | Default, filtered (`All Open` / `Closing <6h` / `Stale Bug`), expandable row | Custom accessible `<table>` + detail panel |
| `PreflightLedgerView` | Bundle selector + 5-gate validator checklist + receipt ledger | Custom split grid |
| `FeedbackDossierView` | Area filter bar + finding list + structured report + copy-repro button | Custom master-detail layout |
| `StatusBadge` | `ok`, `warn`, `err`, `accent`, `neutral` (compact pill, dot + text) | Custom token component |

## 6. Motion

- **Principles:** Subtle, crisp transitions (`140–200ms cubic-bezier(0.2, 0, 0, 1)`) for tab switches, row expansion, and preflight gate evaluation; strictly respects `@media (prefers-reduced-motion: reduce)`.
- **Signature moment:** Running the **Pre-Flight Gate Check** sequentially resolves the 5 compliance checks (`Item Cap ≤3` → `Basic HTTP Fetch` → `Directional Lock` → `WAF / Manipulation Lint` → `Entry-State Slot`) in crisp 90ms ticks, immediately exposing why a JS-walled URL or opposing-side bundle is caught *before* burning a market slot.

## 7. Judge's first 10 seconds

- **What a judge sees on load:** Zero marketing fluff — immediately displays the **Open Market Radar** with real observed competition pots (`\$83.11` judgment + `\$240` settlement across 8 open markets), the `Calgary` stale-cutoff defect already flagged in crimson, the `≥10 judged / ≥3 markets` qualification meter, and the 3 tabs (`Market Radar` · `Preflight & Receipts` · `Feedback Audit Dossier`).
- **One-click demo path:** Loads directly into clearly labelled **`DEMO FIXTURE` mode** (no API key or wallet needed) with a single toggle button to inspect live `evidence/` snapshots once connected, plus a one-click **"Run Preflight Check"** action right in the workbench.

## 8. Responsive and accessibility

- **Breakpoints checked:** `1440px` (desktop), `1024px` (compact laptop), `390px` (mobile — horizontal-scroll safe table wrapper, stacked KPIs & stacked split panels).
- **Accessibility:** Full keyboard tab order across header tabs, filters, and rows; `2px` cobalt visible `:focus-visible` outlines; WCAG AA contrast (`≥7:1` ink-1 on white, `≥4.6:1` accent & status text); semantic landmarks (`<header>`, `<nav>`, `<main>`); `aria-pressed` / `aria-selected` / `aria-live="polite"`; `@media (prefers-reduced-motion: reduce)`.

## 9. Mock data contract

- **API client:** `src/ui/api/client.ts` implementing `fetchOpsSnapshot(mode, simulatedState?)` matching `PRD.md §8` (`GET /api/snapshot?mode=mock|live`). Behind `VITE_USE_MOCK !== 'false'` (default `true` in P5), returns `src/mocks/demoSnapshot.ts` with a realistic 180ms async delay so loading skeletons actually exercise.
- **Fixtures:** `src/mocks/demoSnapshot.ts` uses the exact real open markets and numbers observed from `competition.delphi.fyi/markets.json` on `2026-12-10 07:00 UTC`, realistic preflight cases (including a live basic-fetch failure catch and opposing-side lock catch), realistic simulated receipts, and our 6 real discovered Feedback Bounty audit findings.
- **Mock labelling:** Persistent top provenance pill **`DEMO FIXTURE — NOT LIVE MAINNET DATA`** + inline watermark on fixture receipts until P7 switches to real `evidence/` JSON files.

## 10. Build order

1. `package.json`, `tsconfig.json`, `vite.config.ts`, `src/shared/types.ts`, `src/ui/styles/tokens.css` (tokens + shell).
2. `src/mocks/demoSnapshot.ts` + `src/ui/api/client.ts` (typed mock layer matching PRD contract).
3. `MarketRadarView` (flagship screen with all 4 states) → `PreflightLedgerView` → `FeedbackDossierView`.
4. Polish, build check (`tsc` + `vite build`), visual render check at `1440px` and `390px` → Gate G3.
