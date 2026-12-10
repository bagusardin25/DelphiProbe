# BUGS — DelphiProbe (P8 Bug Hunt Log)

| ID | Severity (P0 blocks demo · P1 visible to judges · P2 minor) | Steps to reproduce | Expected / actual | Status | Fix commit / file |
|---|---|---|---|---|---|
| BUG-01 | P1 | Open Local Ops Console at `390x844` mobile width; scroll Feedback Audit Dossier | Expected sticky header not to cover content & all 3 tabs visible; actual header was `213px` sticky and 3rd tab clipped | Fixed | `src/ui/styles/app.css` |
| BUG-02 | P2 | Select `API Error` in Mock State dropdown | Expected clean code text; actual showed raw markdown backticks around CLI command | Fixed | `src/ui/api/client.ts` |
| BUG-03 | P2 | Click `bundle-br-ipca-hedged-blocked` in Preflight tab after jumping from Radar | Expected selected pill highlight to stay on clicked bundle; actual `useEffect` depended on `bundles` reference | Fixed | `src/ui/components/PreflightLedgerView.tsx` |
| BUG-04 | P2 | View 42-char hex address in Feedback detail body on `390px` viewport | Expected address to wrap cleanly within card padding; actual touched right border | Fixed | `src/ui/styles/app.css` |
| BUG-05 | P1 | Call `startSnapshotServer(dir, 0)` for ephemeral port in E2E test | Expected returned `port` to be OS-assigned port from `server.address()`; actual returned `0` causing `fetch failed` | Fixed | `src/server/index.ts` |
