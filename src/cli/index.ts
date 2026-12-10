import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { EvidenceBundle } from "../shared/types.js";
import { runProtocolAudit } from "../lib/audit.js";
import { loadConfig, maskSecret } from "../lib/env.js";
import { submitApprovedFeedback } from "../lib/feedback.js";
import { loadLocks, resetLocks } from "../lib/locks.js";
import { fetchAndSnapshotMarkets } from "../lib/markets.js";
import { runPreflight } from "../lib/preflight.js";
import { buildLiveSnapshot, loadBundles } from "../lib/snapshot.js";
import {
  checkAccountStatus,
  classifyKeyRecoveryError,
  refreshReceipt,
  submitEvidenceBundle,
} from "../lib/submitter.js";
import { startSnapshotServer } from "../server/index.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const cmd = args[0] ?? "help";
  const rootDir = process.cwd();
  const config = loadConfig(rootDir);

  switch (cmd) {
    case "check": {
      const acceptTerms = args.includes("--accept-terms");
      console.log(`Checking Delphi Evidence API (${config.baseUrl})...`);
      console.log(`API Key: ${maskSecret(config.apiKey)} | Agent: ${config.agentId}`);
      try {
        const res = await checkAccountStatus(config, { acceptTerms });
        console.log("Account check OK:");
        console.log(JSON.stringify(res.limits, null, 2));
        if (!res.limits.termsAccepted) {
          console.log(
            `\nTerms NOT yet accepted (version ${res.rawTerms.version}: ${res.rawTerms.url}).`
          );
          console.log(
            "After reviewing terms, re-run with: npm run cli -- check --accept-terms"
          );
        }
      } catch (err) {
        console.error("Account check failed:", classifyKeyRecoveryError(err));
        process.exitCode = 1;
      }
      break;
    }

    case "markets": {
      const snap = await fetchAndSnapshotMarkets(config);
      console.log(
        `Fetched ${snap.allMarkets.length} total markets at ${snap.fetchedAtUtc} -> ${snap.openMarkets.length} marked evidenceOpen (${snap.staleCutoffs.length} stale cutoff bug!).`
      );
      console.table(
        snap.openMarkets.map((m) => ({
          market: m.shortTitle.slice(0, 38),
          lang: m.primaryLanguage,
          remJ: `$${m.potsRemaining.judgementUsdc.toFixed(2)}`,
          hrsLeft: m.hoursToCutoff,
          vel: `$${m.potVelocityUsdPerHour.toFixed(2)}/h`,
          stale: m.staleCutoffFlag ? "STALE_BUG" : "ok",
          lock: m.lockedDirection ?? "-",
        }))
      );
      console.log(`Snapshot saved: ${snap.snapshotPath}`);
      break;
    }

    case "preflight": {
      const target = args[1];
      const skipNetwork = args.includes("--offline");
      const locks = loadLocks(rootDir);
      const peerBundles = loadBundles(rootDir);
      const bundles = target
        ? [JSON.parse(readFileSync(resolve(rootDir, target), "utf8")) as EvidenceBundle]
        : loadBundles(rootDir);

      if (bundles.length === 0) {
        console.log("No bundles found in bundles/.");
        return;
      }

      let allPassed = true;
      for (const bundle of bundles) {
        const report = await runPreflight(bundle, {
          rootDir,
          locks,
          skipNetworkFetch: skipNetwork,
          saveReport: true,
          peerBundles,
        });
        console.log(
          `\n[${report.passed ? "PASS" : "BLOCKED"}] ${report.bundleId} (${report.direction} · ${report.itemCount}/3 items · ${report.noteChars}/8000 chars)`
        );
        for (const g of report.gates) {
          console.log(`  - [${g.status.toUpperCase()}] ${g.label}: ${g.detail}`);
        }
        console.log(`  -> ${report.recommendation}`);
        if (!report.passed) allPassed = false;
      }
      if (!allPassed) process.exitCode = 1;
      break;
    }

    case "submit": {
      const bundleArg = args[1];
      const live = args.includes("--live");
      const skipNetwork = args.includes("--offline");
      if (!bundleArg) {
        console.error("Usage: npm run cli -- submit <bundles/file.json> [--live]");
        process.exitCode = 1;
        return;
      }
      const bundle = JSON.parse(readFileSync(resolve(rootDir, bundleArg), "utf8")) as EvidenceBundle;
      const waitArg = args.find((a) => a.startsWith("--wait="));
      const waitSeconds = waitArg ? Number(waitArg.split("=")[1]) : 300;
      try {
        const result = await submitEvidenceBundle(config, bundle, {
          live,
          skipNetworkFetch: skipNetwork,
          waitTimeoutMs: Math.max(0, waitSeconds) * 1000,
        });
        if (result.mode === "dry-run") {
          console.log(
            `DRY-RUN PASS for ${bundle.id}. Re-run with --live after user approval to submit to Delphi Mainnet.`
          );
        } else {
          console.log(`LIVE SUBMISSION COMPLETE: ${result.receipt?.submissionId}`);
          console.log(JSON.stringify(result.receipt, null, 2));
          console.log(`Receipt saved: ${result.receiptPath}`);
        }
      } catch (err) {
        console.error("Submit failed:", classifyKeyRecoveryError(err));
        process.exitCode = 1;
      }
      break;
    }

    case "receipt": {
      // Recover/refresh one receipt: npm run cli -- receipt <bundle.json> <submissionId> [waitSeconds]
      const bundleArg = args[1];
      const submissionId = args[2];
      const waitSeconds = Number(args[3] ?? 0);
      if (!bundleArg || !submissionId) {
        console.error("Usage: npm run cli -- receipt <bundles/file.json> <submissionId> [waitSeconds]");
        process.exitCode = 1;
        return;
      }
      const bundle = JSON.parse(readFileSync(resolve(rootDir, bundleArg), "utf8")) as EvidenceBundle;
      try {
        const res = await refreshReceipt(config, bundle, submissionId, { timeoutMs: waitSeconds * 1000 });
        console.log(JSON.stringify(res.receipt, null, 2));
        console.log(
          `Receipt saved: ${res.receiptPath} (polls=${res.telemetry.polls}, retryAfterSeen=${res.telemetry.retryAfterSecondsSeen.join(",") || "-"})`
        );
      } catch (err) {
        console.error("Receipt refresh failed:", classifyKeyRecoveryError(err));
        process.exitCode = 1;
      }
      break;
    }

    case "refresh": {
      // Re-poll every saved receipt that is still queued/judging.
      const receiptsDir = resolve(rootDir, "evidence", "receipts");
      if (!existsSync(receiptsDir)) {
        console.log("No receipts yet.");
        return;
      }
      const bundlesById = new Map(loadBundles(rootDir).map((b) => [b.id, b]));
      for (const name of readdirSync(receiptsDir).filter((n) => n.endsWith(".json"))) {
        const saved = JSON.parse(readFileSync(resolve(receiptsDir, name), "utf8")) as {
          receipt: import("../shared/types.js").SubmissionReceipt;
          bundleId?: string;
        };
        const r0 = saved.receipt;
        if (r0.verdict !== "queued") {
          console.log(`${r0.submissionId} ${r0.marketShortTitle}: ${r0.verdict} ($${r0.judgmentRewardUsdc})`);
          continue;
        }
        const bundle =
          (saved.bundleId && bundlesById.get(saved.bundleId)) ||
          [...bundlesById.values()].find(
            (b) => b.marketAddress.toLowerCase() === r0.marketAddress.toLowerCase()
          );
        if (!bundle) {
          console.log(`${r0.submissionId}: no matching bundle, skipped`);
          continue;
        }
        const res = await refreshReceipt(config, bundle, r0.submissionId, {
          submittedAtUtc: r0.submittedAtUtc,
        });
        const r = res.receipt;
        console.log(
          `${r.submissionId} ${r.marketShortTitle}: ${r.verdict} ($${r.judgmentRewardUsdc}) - ${r.rationale.slice(0, 160)}`
        );
      }
      break;
    }

    case "audit": {
      const skipNetwork = args.includes("--offline");
      const res = await runProtocolAudit(config, { skipNetwork });
      console.log(`Audit completed at ${res.auditedAtUtc}`);
      console.log(`SDK @gensyn-ai/gensyn-delphi-sdk@${res.sdkAudit.sdkVersion}:`);
      console.log(
        `  - Missing EvidenceLimits fields: ${res.sdkAudit.missingLimitsFields.join(", ") || "none"}`
      );
      console.log(
        `  - Missing EvidenceErrorCode members: ${res.sdkAudit.missingErrorCodes.join(", ") || "none"}`
      );
      console.log(`  - Sets default User-Agent: ${res.sdkAudit.setsDefaultUserAgent}`);
      console.log(
        `  - HTML 403 misclassified as server_error: ${res.sdkAudit.html403MisclassifiedAsServerError}`
      );
      console.log(
        `  - OpenAPI paths inspected: ${res.sdkAudit.openApiPathCount ?? "skipped/unavailable"}`
      );
      console.log(`\nGenerated ${res.findings.length} structured Feedback Bounty reports -> ${res.outputPath}`);
      console.table(
        res.findings.map((f) => ({
          id: f.id,
          area: f.area,
          sev: f.severity,
          titleLen: `${f.title.length}/120`,
          textLen: `${f.text.length}/4000`,
          status: f.status,
        }))
      );
      break;
    }

    case "feedback": {
      const send = args.includes("--send");
      const findingsPath = resolve(rootDir, "evidence", "audit", "findings.json");
      if (!existsSync(findingsPath)) {
        console.error("No audit findings found. Run `npm run cli -- audit` first.");
        process.exitCode = 1;
        return;
      }
      const { findings } = JSON.parse(readFileSync(findingsPath, "utf8")) as {
        findings: import("../shared/types.js").AuditFinding[];
      };
      const saveFindings = () =>
        writeFileSync(
          findingsPath,
          JSON.stringify({ auditedAtUtc: new Date().toISOString(), findings }, null, 2) + "\n",
          "utf8"
        );
      let res: Awaited<ReturnType<typeof submitApprovedFeedback>>;
      try {
        res = await submitApprovedFeedback(config, findings, { send });
      } catch (err) {
        // Reports sent before the failure are already marked "submitted" in memory: keep that.
        if (send) saveFindings();
        throw err;
      }
      console.log(`Feedback mode: ${res.mode.toUpperCase()} (${res.validated.length} reports)`);
      console.table(res.validated);
      if (send) {
        console.log(`Submitted ${res.submitted.length} reports; GET ?mine=1 returned ${res.mineCount}.`);
        saveFindings();
      } else {
        console.log("Dry-run only. Re-run with --send after Gate G6 approval to POST to feedback.delphi.fyi.");
      }
      break;
    }

    case "status": {
      const snap = buildLiveSnapshot(rootDir);
      console.log("DelphiProbe Live Qualification & Audit Summary:");
      console.log(JSON.stringify(snap.qualification, null, 2));
      console.log(
        `Cached open markets: ${snap.markets.length} | Bundles: ${snap.bundles.length} | Preflights: ${snap.preflights.length} | Receipts: ${snap.receipts.length} | Audit reports: ${snap.findings.length}`
      );
      break;
    }

    case "reset": {
      resetLocks(rootDir);
      const preflightDir = resolve(rootDir, "evidence", "preflight");
      if (existsSync(preflightDir)) rmSync(preflightDir, { recursive: true, force: true });
      mkdirSync(preflightDir, { recursive: true });
      console.log("Reset directional locks and preflight cache cleanly.");
      break;
    }

    case "serve": {
      const port = Number(args[1] ?? 4319);
      const { port: bound } = await startSnapshotServer(rootDir, port);
      console.log(`DelphiProbe local API listening on http://127.0.0.1:${bound} (/api/health, /api/snapshot)`);
      break;
    }

    default: {
      console.log(
        [
          "DelphiProbe CLI commands:",
          "  npm run cli -- markets                  Fetch & rank live markets.json + detect stale cutoffs",
          "  npm run cli -- check [--accept-terms]   Verify API key, /v1/limits, /v1/terms",
          "  npm run cli -- preflight [bundle.json]  Run 8-gate pre-flight validator on bundles",
          "  npm run cli -- submit <bundle> [--live] Submit via @gensyn-ai/gensyn-delphi-sdk (dry-run default)",
          "  npm run cli -- receipt <bundle> <id> [s] Recover/refresh one live receipt (optional wait seconds)",
          "  npm run cli -- refresh                  Re-poll every queued receipt",
          "  npm run cli -- audit [--offline]        Run OpenAPI + SDK + markets.json + docs audit",
          "  npm run cli -- feedback [--send]        Validate or POST approved Feedback Bounty reports",
          "  npm run cli -- status                   Print qualification & telemetry summary",
          "  npm run cli -- serve [port]             Run local /api/snapshot & /api/health server",
          "  npm run cli -- reset                    Reset local locks & preflight cache",
        ].join("\n")
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
