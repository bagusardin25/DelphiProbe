import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildLiveSnapshot } from "./lib/snapshot.js";

const rootDir = process.cwd();
const publicDir = resolve(rootDir, "public");
mkdirSync(publicDir, { recursive: true });

const snap = buildLiveSnapshot(rootDir);
// Never include any secret or wallet address in public static export
writeFileSync(
  resolve(publicDir, "evidence-snapshot.json"),
  JSON.stringify(snap, null, 2) + "\n",
  "utf8"
);

writeFileSync(
  resolve(publicDir, "health.json"),
  JSON.stringify(
    {
      status: "ok",
      service: "delphi-probe-static-ops-console",
      exportedAtUtc: snap.generatedAtUtc,
      marketsCached: snap.markets.length,
      preflightsLogged: snap.preflights.length,
      receiptsLogged: snap.receipts.length,
      auditFindingsReady: snap.findings.length,
    },
    null,
    2
  ) + "\n",
  "utf8"
);

console.log(
  `Exported static Vercel snapshot: ${snap.markets.length} live markets, ${snap.preflights.length} preflights, ${snap.findings.length} audit findings -> public/evidence-snapshot.json & public/health.json`
);
