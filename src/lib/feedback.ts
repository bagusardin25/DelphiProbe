import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { AuditFinding, FeedbackArea } from "../shared/types.js";
import type { DelphiProbeConfig } from "./env.js";

const VALID_AREAS = new Set<FeedbackArea>([
  "api",
  "keys",
  "markets",
  "judging",
  "rewards",
  "docs",
  "site",
  "other",
]);

const WALLET_REGEX = /^0x[a-fA-F0-9]{40}$/;

export interface FeedbackValidationResult {
  valid: boolean;
  errors: string[];
  bodyBytes: number;
}

export function buildFeedbackText(finding: AuditFinding): string {
  const base = (finding.text ?? "").trim();
  const repro = (finding.reproCommand ?? "").trim();
  if (!repro || base.includes("Repro:")) return base;
  const combined = `${base}\n\nRepro:\n${repro}`;
  return combined.length <= 4000 ? combined : base;
}

export function validateFeedbackPayload(
  finding: AuditFinding,
  issuedWallet: string
): FeedbackValidationResult {
  const errors: string[] = [];
  const fullText = buildFeedbackText(finding);
  if (!WALLET_REGEX.test(issuedWallet)) {
    errors.push(
      `Invalid DELPHI_ISSUED_WALLET (${describeWalletShape(issuedWallet)}). Must be 0x + 40 hex chars matching "Issued to wallet" on https://api-access.delphi.fyi.`
    );
  }
  if (!VALID_AREAS.has(finding.area)) {
    errors.push(`Invalid feedback area '${finding.area}'.`);
  }
  if (!finding.title || finding.title.length > 120) {
    errors.push(`Title must be 1-120 chars (got ${finding.title?.length ?? 0}).`);
  }
  if (!fullText || fullText.length < 1 || fullText.length > 4000) {
    errors.push(`Text (including Repro) must be 1-4000 chars (got ${fullText.length}).`);
  }
  const payload = buildFeedbackRequestBody(finding, issuedWallet);
  const bodyBytes = Buffer.byteLength(JSON.stringify(payload), "utf8");
  if (bodyBytes > 20_000) {
    errors.push(`Serialized JSON body is ${bodyBytes} bytes (max 20,000 bytes).`);
  }
  return { valid: errors.length === 0, errors, bodyBytes };
}

export function buildFeedbackRequestBody(
  finding: AuditFinding,
  issuedWallet: string
): Record<string, string> {
  const body: Record<string, string> = {
    wallet: issuedWallet,
    area: finding.area,
    title: finding.title,
    text: buildFeedbackText(finding),
    topic: "agent-competition-evidence-mining",
  };
  if (finding.marketId) body.marketId = finding.marketId;
  if (finding.submissionId) body.submissionId = finding.submissionId;
  return body;
}

export async function submitApprovedFeedback(
  config: DelphiProbeConfig,
  findings: AuditFinding[],
  opts: { send?: boolean; fetchFn?: typeof fetch } = {}
): Promise<{
  mode: "dry-run" | "live";
  validated: Array<{ id: string; area: string; titleLen: number; textLen: number; bodyBytes: number; errors: string[] }>;
  submitted: Array<{ id: string; feedbackId: string; createdAt: string }>;
  mineCount?: number;
}> {
  const approved = findings.filter((f) => f.status === "approved").slice(0, 8);
  const validated = approved.map((f) => {
    const v = validateFeedbackPayload(f, config.issuedWallet);
    return {
      id: f.id,
      area: f.area,
      titleLen: f.title.length,
      textLen: f.text.length,
      bodyBytes: v.bodyBytes,
      errors: v.errors,
    };
  });

  if (!opts.send) {
    return { mode: "dry-run", validated, submitted: [] };
  }

  if (!config.apiKey) {
    throw new Error("DELPHI_API_ACCESS_KEY is required to POST to feedback.delphi.fyi.");
  }
  const invalid = validated.filter((v) => v.errors.length > 0);
  if (invalid.length > 0) {
    throw new Error(
      `Feedback payload validation failed: ${invalid.map((i) => `${i.id}: ${i.errors.join("; ")}`).join(" | ")}`
    );
  }

  const fetchFn = opts.fetchFn ?? fetch;
  const submitted: Array<{ id: string; feedbackId: string; createdAt: string }> = [];
  const outDir = resolve(config.rootDir, "evidence", "feedback");
  mkdirSync(outDir, { recursive: true });
  // Written after every 201 so a later failure never loses the record of reports already sent.
  const persistSubmitted = () =>
    writeFileSync(
      resolve(outDir, "submitted.json"),
      JSON.stringify({ submittedAtUtc: new Date().toISOString(), submitted }, null, 2) + "\n",
      "utf8"
    );

  for (const finding of approved) {
    const body = buildFeedbackRequestBody(finding, config.issuedWallet);
    const res = await fetchFn(config.feedbackUrl, {
      method: "POST",
      headers: {
        // feedback.delphi.fyi requires x-api-key (NOT Authorization: Bearer!)
        "x-api-key": config.apiKey,
        "Content-Type": "application/json",
        "User-Agent": config.userAgent,
        "X-Agent-Id": config.agentId,
        "X-Agent-Harness": config.agentHarness,
        "X-Agent-Model": config.agentModel,
      },
      body: JSON.stringify(body),
    });

    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(
        `feedback.delphi.fyi rejected ${finding.id} with HTTP ${res.status}: ${rawText.slice(0, 300)}`
      );
    }
    const parsed = JSON.parse(rawText) as { id: string; createdAt: string };
    submitted.push({ id: finding.id, feedbackId: parsed.id, createdAt: parsed.createdAt });
    finding.status = "submitted";
    finding.feedbackId = parsed.id;
    finding.submittedAtUtc = parsed.createdAt;
    persistSubmitted();
  }

  // Verify via GET ?mine=1
  const mineRes = await fetchFn(`${config.feedbackUrl}?mine=1`, {
    headers: {
      "x-api-key": config.apiKey,
      "User-Agent": config.userAgent,
    },
  });
  let mineData: unknown = null;
  let mineCount = 0;
  if (mineRes.ok) {
    mineData = await mineRes.json();
    mineCount = Array.isArray(mineData)
      ? mineData.length
      : Array.isArray((mineData as { items?: unknown[] })?.items)
        ? (mineData as { items: unknown[] }).items.length
        : submitted.length;
  }

  persistSubmitted();
  // The list echoes the wallet each entry was filed under; keep it out of the committed evidence.
  const redactWallet = (key: string, value: unknown) =>
    /wallet/i.test(key) && typeof value === "string" ? `${value.slice(0, 6)}...${value.slice(-4)}` : value;
  writeFileSync(
    resolve(outDir, "mine.json"),
    JSON.stringify({ fetchedAtUtc: new Date().toISOString(), data: mineData }, redactWallet, 2) + "\n",
    "utf8"
  );

  return { mode: "live", validated, submitted, mineCount };
}

/** Describes why a wallet string is malformed without printing the address itself. */
function describeWalletShape(wallet: string | undefined): string {
  if (!wallet) return "empty";
  const issues: string[] = [];
  if (!wallet.startsWith("0x")) issues.push(`prefix is "${wallet.slice(0, 2)}", expected "0x" (zero-x)`);
  const body = wallet.slice(2);
  if (body.length !== 40) issues.push(`${body.length} chars after the prefix, expected 40`);
  if (/[^0-9a-fA-F]/.test(body)) issues.push("non-hex characters after the prefix");
  return issues.length ? issues.join("; ") : "format looks valid";
}
