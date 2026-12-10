import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type {
  AuditFinding,
  CompetitionMarket,
  EvidenceBundle,
  LimitsSummary,
  OpsSnapshot,
  PreflightReport,
  QualificationSummary,
  SubmissionReceipt,
} from "../shared/types.js";
import { loadSavedReceipts } from "./audit.js";

function readJsonSafe<T>(filePath: string): T | null {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(readFileSync(filePath, "utf8")) as T;
  } catch {
    return null;
  }
}

export function loadBundles(rootDir: string): EvidenceBundle[] {
  const dir = resolve(rootDir, "bundles");
  if (!existsSync(dir)) return [];
  const list: EvidenceBundle[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    const item = readJsonSafe<EvidenceBundle>(resolve(dir, name));
    if (item && item.id) list.push(item);
  }
  return list.sort((a, b) => a.id.localeCompare(b.id));
}

export function loadPreflights(rootDir: string): PreflightReport[] {
  const dir = resolve(rootDir, "evidence", "preflight");
  if (!existsSync(dir)) return [];
  const list: PreflightReport[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    const item = readJsonSafe<PreflightReport>(resolve(dir, name));
    if (item && item.bundleId) list.push(item);
  }
  return list.sort((a, b) => b.checkedAtUtc.localeCompare(a.checkedAtUtc));
}

export function computeQualification(receipts: SubmissionReceipt[]): QualificationSummary {
  const judged = receipts.filter(
    (r) => r.verdict !== "queued" && r.verdict !== "manipulation"
  );
  const distinctMarkets = new Set(judged.map((r) => r.marketAddress.toLowerCase())).size;
  // "below_minimum" is an accepted verdict that paid 0 (API status "accepted", zeroPayReason below_minimum)
  const accepted = judged.filter((r) => r.verdict === "accepted" || r.verdict === "below_minimum");
  const totalJudgmentUsdc = Number(
    judged.reduce((s, r) => s + r.judgmentRewardUsdc, 0).toFixed(4)
  );
  const totalMaxSettlementUsdc = Number(
    judged.reduce((s, r) => s + r.maxSettlementUsdc, 0).toFixed(4)
  );

  // Detect any accidental opposing-side submissions
  const dirsByMarket = new Map<string, Set<string>>();
  for (const r of judged) {
    const key = r.marketAddress.toLowerCase();
    const set = dirsByMarket.get(key) ?? new Set<string>();
    set.add(r.direction);
    dirsByMarket.set(key, set);
  }
  let opposingSideCancellations = 0;
  for (const set of dirsByMarket.values()) {
    if (set.size > 1) opposingSideCancellations += 1;
  }

  return {
    judgedSubmissions: judged.length,
    minSubmissions: 10,
    distinctMarkets,
    minMarkets: 3,
    qualified: judged.length >= 10 && distinctMarkets >= 3,
    acceptedCount: accepted.length,
    acceptanceRatePct: judged.length > 0 ? Number(((accepted.length / judged.length) * 100).toFixed(1)) : 0,
    totalJudgmentUsdc,
    totalMaxSettlementUsdc,
    opposingSideCancellations,
  };
}

export function buildLiveSnapshot(rootDir: string): OpsSnapshot {
  const marketsFile = readJsonSafe<{ openMarkets?: CompetitionMarket[] }>(
    resolve(rootDir, "evidence", "markets", "latest.json")
  );
  const limitsFile = readJsonSafe<{ limits?: LimitsSummary }>(
    resolve(rootDir, "evidence", "limits-latest.json")
  );
  const auditFile = readJsonSafe<{ findings?: AuditFinding[] }>(
    resolve(rootDir, "evidence", "audit", "findings.json")
  );
  const feedbackSubmitted = readJsonSafe<{
    submitted?: Array<{ id: string; feedbackId: string; createdAt: string }>;
  }>(resolve(rootDir, "evidence", "feedback", "submitted.json"));

  const submittedById = new Map(
    (feedbackSubmitted?.submitted ?? []).map((s) => [s.id, s])
  );
  const mergedFindings: AuditFinding[] = (auditFile?.findings ?? []).map((f) => {
    const match = submittedById.get(f.id);
    return match
      ? { ...f, status: "submitted", feedbackId: match.feedbackId, submittedAtUtc: match.createdAt }
      : f;
  });

  const bundles = loadBundles(rootDir);
  const preflights = loadPreflights(rootDir);
  const receipts = loadSavedReceipts(rootDir);
  const qualification = computeQualification(receipts);

  const evidenceDir = resolve(rootDir, "evidence");
  if (existsSync(evidenceDir)) {
    try {
      mkdirSync(evidenceDir, { recursive: true });
      writeFileSync(
        resolve(evidenceDir, "qualification-summary.json"),
        JSON.stringify(
          { generatedAtUtc: new Date().toISOString(), qualification },
          null,
          2
        ) + "\n",
        "utf8"
      );
    } catch {
      // ignore read-only environments
    }
  }

  const limits: LimitsSummary = limitsFile?.limits ?? {
    hourlyRemaining: 0,
    hourlyLimit: 20,
    resetAtUtc: new Date().toISOString(),
    tier: "standard",
    restrictedReasons: [],
    duplicateRefundsLeft: 10,
    termsAccepted: false,
    termsVersion: null,
  };

  return {
    mode: "live",
    generatedAtUtc: new Date().toISOString(),
    competitionCloseUtc: "2026-12-11T17:00:00.000Z",
    limits,
    qualification,
    markets: marketsFile?.openMarkets ?? [],
    bundles,
    preflights,
    receipts,
    findings: mergedFindings,
  };
}
