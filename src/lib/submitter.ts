import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import {
  EvidenceApiError,
  TermsNotAcceptedError,
  type EvidenceLimits,
  type EvidenceTerms,
  type Submission,
} from "@gensyn-ai/gensyn-delphi-sdk";
import type { EvidenceBundle, LimitsSummary, SubmissionReceipt } from "../shared/types.js";
import { createEvidenceClient, type DelphiProbeConfig } from "./env.js";
import { loadLocks, recordDirectionalLock } from "./locks.js";
import { canonicalizeUrl, runPreflight } from "./preflight.js";
import { loadBundles } from "./snapshot.js";

/**
 * Runtime response from GET /v1/limits includes `standing` and `duplicateRefundsLeft`
 * per skill.md, even though @gensyn-ai/gensyn-delphi-sdk@2.6.2 omits them from
 * its EvidenceLimits TypeScript interface (documented in Audit Finding #5!).
 */
type ExtendedEvidenceLimits = EvidenceLimits & {
  standing?: {
    tier?: "standard" | "restricted";
    restrictedReasons?: string[];
  };
  duplicateRefundsLeft?: number;
};

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function baseUnitsToUsdc(raw: string | null | undefined): number {
  const n = Number(raw ?? 0);
  return Number.isFinite(n) ? Number((n / 1_000_000).toFixed(6)) : 0;
}

export function classifyKeyRecoveryError(err: unknown): string {
  if (err instanceof TermsNotAcceptedError) {
    return `403 terms_not_accepted — Read terms at ${err.terms.url} (version ${err.terms.version}) and confirm acceptance via \`npm run cli -- check --accept-terms\`.`;
  }
  if (err instanceof EvidenceApiError) {
    if (err.status === 403 && err.message.includes("<html")) {
      return `403 HTML WAF block (SDK misclassified as code='${err.code}') — Firewall refused upload (often SQL-like text in attachment). Put facts in note or link source instead.`;
    }
    if (err.status === 401) {
      return `401 unauthorized — Check DELPHI_API_ACCESS_KEY in .env or follow https://competition.delphi.fyi/key-recovery.md.`;
    }
    if (err.status === 403 && err.code === "no_delphi_account") {
      return `403 no_delphi_account — Key is active, but its wallet has no Delphi account yet. Sign in once at https://delphi.fyi with the same login method used on https://api-access.delphi.fyi, wait 1 min, retry.`;
    }
    if (err.status === 404) {
      return `404 evidence access not active yet — Either not registered on DoraHacks with your Delphi profile wallet, or registered within the last 30 min (sync runs every 5 min). Retry every 2 min.`;
    }
    return `HTTP ${err.status} (${err.code}): ${err.message}`;
  }
  return err instanceof Error ? err.message : String(err);
}

export async function checkAccountStatus(
  config: DelphiProbeConfig,
  opts: { acceptTerms?: boolean; fetchFn?: typeof fetch } = {}
): Promise<{
  limits: LimitsSummary;
  rawLimits: ExtendedEvidenceLimits;
  rawTerms: EvidenceTerms;
}> {
  const client = createEvidenceClient(config, opts.fetchFn);
  const limitsRes = await client.getLimits();
  const rawLimits = limitsRes.data as ExtendedEvidenceLimits;

  let termsRes = await client.getTerms();
  if (!termsRes.data.acceptedAt && opts.acceptTerms) {
    await client.acceptTerms(termsRes.data.version);
    termsRes = await client.getTerms();
  }

  const limits: LimitsSummary = {
    hourlyRemaining: rawLimits.submitsLeftThisHour,
    hourlyLimit: rawLimits.submitsPerHour,
    resetAtUtc: rawLimits.hourEndsAt,
    tier: rawLimits.standing?.tier ?? (rawLimits.submissionsPerMarket <= 1 ? "restricted" : "standard"),
    restrictedReasons: rawLimits.standing?.restrictedReasons ?? [],
    duplicateRefundsLeft: rawLimits.duplicateRefundsLeft ?? 10,
    termsAccepted: Boolean(termsRes.data.acceptedAt),
    termsVersion: termsRes.data.version ?? null,
  };

  const outDir = resolve(config.rootDir, "evidence");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    resolve(outDir, "limits-latest.json"),
    JSON.stringify(
      {
        checkedAtUtc: new Date().toISOString(),
        limits,
        rawLimits,
        rawTerms: termsRes.data,
        meta: limitsRes.meta,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  return { limits, rawLimits, rawTerms: termsRes.data };
}

function mapSubmissionToReceipt(
  bundle: EvidenceBundle,
  sub: Submission,
  submittedAtUtc: string,
  latencyMs: number
): SubmissionReceipt {
  const m =
    sub.markets.find(
      (item) => item.marketAddress.toLowerCase() === bundle.marketAddress.toLowerCase()
    ) ?? sub.markets[0];

  const rawVerdict = (m?.verdict ?? sub.status ?? "queued").toLowerCase();
  const terminalSub = sub.status === "judged" || sub.status === "rejected" || sub.status === "failed" || sub.status === "unmatched";
  let verdict: SubmissionReceipt["verdict"] = "queued";
  if (rawVerdict === "accepted" && m?.zeroPayReason === "below_minimum") {
    verdict = "below_minimum";
  } else if (
    rawVerdict === "accepted" ||
    rawVerdict === "duplicate" ||
    rawVerdict === "unverifiable" ||
    rawVerdict === "manipulation" ||
    rawVerdict === "rejected"
  ) {
    verdict = rawVerdict;
  } else if (terminalSub) {
    verdict = "rejected";
  }

  return {
    submissionId: sub.id,
    marketAddress: bundle.marketAddress,
    marketShortTitle: bundle.marketShortTitle,
    direction: bundle.direction,
    submittedAtUtc,
    judgedAtUtc: sub.status === "judged" || sub.status === "rejected" ? new Date().toISOString() : null,
    latencyMs,
    // The SDK resolves on 2xx without exposing the status (OpenAPI: 200 or 202), so it is not recorded.
    httpStatus: null,
    verdict,
    rationale: m?.reason ?? `Submission status: ${sub.status}`,
    zeroPayReason: m?.zeroPayReason ?? null,
    judgmentRewardUsdc: baseUnitsToUsdc(m?.bounty?.amount),
    maxSettlementUsdc: baseUnitsToUsdc(m?.settlementUpTo),
    isFixture: false,
  };
}

const TERMINAL_STATUSES = new Set(["judged", "rejected", "failed", "unmatched"]);

export interface PollTelemetry {
  polls: number;
  retryAfterSecondsSeen: number[];
  timedOut: boolean;
}

/**
 * Polls GET /v1/submissions/{id} until terminal or until timeoutMs, sleeping
 * min(Retry-After, maxIntervalMs, time left). Unlike SDK 2.6.2's
 * waitForSubmission (which throws "Timed out" immediately whenever Retry-After
 * exceeds the remaining budget), this never throws on timeout: it returns the
 * last observed state so the receipt can still be saved and refreshed later.
 */
export async function pollSubmission(
  client: ReturnType<typeof createEvidenceClient>,
  id: string,
  opts: { timeoutMs?: number; maxIntervalMs?: number } = {}
): Promise<{ submission: Submission; telemetry: PollTelemetry }> {
  const deadline = Date.now() + (opts.timeoutMs ?? 300_000);
  const maxInterval = opts.maxIntervalMs ?? 15_000;
  const telemetry: PollTelemetry = { polls: 0, retryAfterSecondsSeen: [], timedOut: false };
  for (;;) {
    const res = await client.getSubmission(id);
    telemetry.polls += 1;
    if (res.meta.retryAfterSeconds !== undefined) telemetry.retryAfterSecondsSeen.push(res.meta.retryAfterSeconds);
    if (TERMINAL_STATUSES.has(res.data.status)) return { submission: res.data, telemetry };
    const left = deadline - Date.now();
    if (left <= 0) {
      telemetry.timedOut = true;
      return { submission: res.data, telemetry };
    }
    const wanted = (res.meta.retryAfterSeconds ?? 0) * 1000 || 3000;
    await new Promise((r) => setTimeout(r, Math.max(1000, Math.min(wanted, maxInterval, left))));
  }
}

export function writeReceiptFile(
  rootDir: string,
  receipt: SubmissionReceipt,
  extra: Record<string, unknown>
): string {
  const receiptsDir = resolve(rootDir, "evidence", "receipts");
  mkdirSync(receiptsDir, { recursive: true });
  const receiptPath = resolve(receiptsDir, `${receipt.submissionId}.json`);
  writeFileSync(receiptPath, JSON.stringify({ receipt, ...extra }, null, 2) + "\n", "utf8");
  return receiptPath;
}

/** Re-fetches a submission by id and (re)writes its receipt — used for recovery and refresh. */
export async function refreshReceipt(
  config: DelphiProbeConfig,
  bundle: EvidenceBundle,
  submissionId: string,
  opts: { submittedAtUtc?: string; timeoutMs?: number; fetchFn?: typeof fetch } = {}
): Promise<{ receipt: SubmissionReceipt; receiptPath: string; telemetry: PollTelemetry }> {
  const client = createEvidenceClient(config, opts.fetchFn);
  const startMs = Date.now();
  const { submission, telemetry } = await pollSubmission(client, submissionId, {
    timeoutMs: opts.timeoutMs ?? 0,
  });
  const submittedAtUtc = opts.submittedAtUtc ?? submission.createdAt ?? new Date(startMs).toISOString();
  const latencyMs = Math.max(0, Date.now() - Date.parse(submittedAtUtc));
  const receipt = mapSubmissionToReceipt(bundle, submission, submittedAtUtc, latencyMs);
  const receiptPath = writeReceiptFile(config.rootDir, receipt, {
    bundleId: bundle.id,
    pollTelemetry: telemetry,
    rawSubmission: submission,
    refreshedAtUtc: new Date().toISOString(),
  });
  return { receipt, receiptPath, telemetry };
}

export async function submitEvidenceBundle(
  config: DelphiProbeConfig,
  bundle: EvidenceBundle,
  opts: {
    live?: boolean;
    skipNetworkFetch?: boolean;
    fetchFn?: typeof fetch;
    waitTimeoutMs?: number;
    peerBundles?: EvidenceBundle[];
  } = {}
): Promise<{
  mode: "dry-run" | "live";
  preflightPassed: boolean;
  receipt?: SubmissionReceipt;
  receiptPath?: string;
}> {
  const locks = loadLocks(config.rootDir);
  const preflight = await runPreflight(bundle, {
    rootDir: config.rootDir,
    locks,
    skipNetworkFetch: opts.skipNetworkFetch,
    fetchFn: opts.fetchFn,
    saveReport: true,
    peerBundles: opts.peerBundles ?? loadBundles(config.rootDir),
  });

  if (!preflight.passed) {
    throw new Error(`Pre-flight BLOCKED bundle ${bundle.id}: ${preflight.recommendation}`);
  }

  if (!opts.live) {
    return { mode: "dry-run", preflightPassed: true };
  }

  const client = createEvidenceClient(config, opts.fetchFn);
  const entryStateRes = await client.getEntryState(bundle.marketAddress);
  if (!entryStateRes.data.canSubmit) {
    throw new Error(
      `Market ${bundle.marketAddress} entry-state refused submission: ${entryStateRes.data.reason ?? "canSubmit=false"}`
    );
  }

  const blobs: Blob[] = [];
  for (const rel of bundle.files ?? []) {
    const abs = resolve(config.rootDir, rel);
    const bytes = readFileSync(abs);
    const mime = MIME_BY_EXT[extname(abs).toLowerCase()] ?? "application/octet-stream";
    const file = new File([bytes], basename(abs), { type: mime });
    blobs.push(file);
  }

  const startMs = Date.now();
  const submittedAtUtc = new Date(startMs).toISOString();
  const cleanLinks = (bundle.links ?? []).map((u) => {
    try {
      return canonicalizeUrl(u);
    } catch {
      return u.trim();
    }
  });
  const submitRes = await client.submitEvidence({
    note: bundle.note,
    links: cleanLinks,
    files: blobs.length > 0 ? blobs : undefined,
    marketAddress: bundle.marketAddress,
    idempotencyKey: bundle.idempotencyKey,
  });

  // Immediately lock direction locally once Delphi accepts the submission ID
  recordDirectionalLock(config.rootDir, bundle.marketAddress, bundle.direction, submitRes.data.id);

  let finalSubmission = submitRes.data;
  let telemetry: PollTelemetry = { polls: 0, retryAfterSecondsSeen: [], timedOut: false };
  if (!TERMINAL_STATUSES.has(finalSubmission.status)) {
    const polled = await pollSubmission(client, finalSubmission.id, {
      timeoutMs: opts.waitTimeoutMs ?? 300_000,
    });
    finalSubmission = polled.submission;
    telemetry = polled.telemetry;
  }

  const latencyMs = Date.now() - startMs;
  const receipt = mapSubmissionToReceipt(bundle, finalSubmission, submittedAtUtc, latencyMs);
  const receiptPath = writeReceiptFile(config.rootDir, receipt, {
    bundleId: bundle.id,
    entryStateBefore: entryStateRes.data,
    submitMeta: submitRes.meta,
    pollTelemetry: telemetry,
    rawSubmission: finalSubmission,
  });

  return {
    mode: "live",
    preflightPassed: true,
    receipt,
    receiptPath,
  };
}
