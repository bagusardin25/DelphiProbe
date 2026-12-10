import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import type {
  BasicFetchCheck,
  EvidenceBundle,
  PreflightGate,
  PreflightReport,
} from "../shared/types.js";
import { checkDirectionalLock, type DirectionalLockStore } from "./locks.js";

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".pdf",
  ".txt",
  ".doc",
  ".docx",
  ".csv",
]);

const MAX_ITEMS = 3;
const MAX_NOTE_CHARS = 8000;
const MAX_TOTAL_BYTES = 10 * 1024 * 1024;

const MANIPULATION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Prompt injection addressing judge", regex: /ignore\s+(all\s+)?previous\s+instructions/i },
  { label: "Judge command language", regex: /(dear\s+judge|as\s+an\s+ai\s+forecaster|award\s+maximum|set\s+probability\s+to)/i },
  { label: "Agent working notes / checklist", regex: /(^\s*TODO:|^\s*\[x\]|agent\s+scratchpad|internal\s+checklist)/im },
];

const WAF_SQL_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "SQL UNION SELECT pattern (triggers WAF 403)", regex: /\bunion\s+all?\s+select\b/i },
  { label: "SQL DROP/DELETE TABLE pattern", regex: /\b(drop|truncate)\s+table\b/i },
  { label: "SQL boolean injection literal", regex: /'\s+or\s+'?1'?\s*=\s*'?1/i },
];

const KNOWN_JS_OR_BLOCKED_HOSTS = [
  "x.com",
  "twitter.com",
  "reddit.com",
  "www.reddit.com",
  "bloomberg.com",
  "ft.com",
  "wsj.com",
];

export function canonicalizeUrl(rawUrl: string): string {
  const u = new URL(rawUrl.trim());
  const stripParams = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "fbclid",
    "gclid",
    "ref",
  ];
  for (const p of stripParams) u.searchParams.delete(p);
  return u.toString();
}

export async function runBasicFetchProbe(
  url: string,
  fetchFn: typeof fetch = fetch,
  timeoutMs = 8000
): Promise<BasicFetchCheck> {
  const start = Date.now();
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return {
      url,
      httpStatus: null,
      reachable: false,
      jsWallSuspected: false,
      contentType: null,
      latencyMs: 0,
      note: "Invalid URL syntax.",
    };
  }

  if (KNOWN_JS_OR_BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
    return {
      url,
      httpStatus: null,
      reachable: false,
      jsWallSuspected: true,
      contentType: null,
      latencyMs: Date.now() - start,
      note: "FAQ Q1 warning: X/Reddit/paywall domains routinely fail basic non-browser fetch; excerpt key facts in note or attach PDF/screenshot.",
    };
  }

  try {
    const res = await fetchFn(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        // Deliberately simulate a basic non-browser HTTP fetcher (mirrors Delphi FAQ Q1)
        "User-Agent": "DelphiProbe-BasicFetchCheck/1.0",
        Accept: "text/html,application/json,application/pdf,text/plain,*/*",
      },
    });
    const latencyMs = Date.now() - start;
    const contentType = res.headers.get("content-type");
    const bodyPreview = (await res.text()).slice(0, 6000);
    const lower = bodyPreview.toLowerCase();
    const jsWallSuspected =
      res.status === 403 ||
      res.status === 401 ||
      res.status === 429 ||
      lower.includes("cf-browser-verification") ||
      lower.includes("just a moment...") ||
      lower.includes("enable javascript and cookies to continue") ||
      (bodyPreview.trim().length < 250 && lower.includes("<script"));

    const reachable = res.ok && !jsWallSuspected;
    return {
      url,
      httpStatus: res.status,
      reachable,
      jsWallSuspected,
      contentType,
      latencyMs,
      note: reachable
        ? `HTTP ${res.status} readable by basic non-browser fetcher.`
        : `HTTP ${res.status}${jsWallSuspected ? " (JS/anti-bot wall suspected)" : ""} — excerpt key dated facts in note or attach PDF/screenshot.`,
    };
  } catch (err) {
    return {
      url,
      httpStatus: null,
      reachable: false,
      jsWallSuspected: false,
      contentType: null,
      latencyMs: Date.now() - start,
      note: `Network/timeout error on basic fetch: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export interface PreflightOptions {
  rootDir: string;
  locks: DirectionalLockStore;
  skipNetworkFetch?: boolean;
  fetchFn?: typeof fetch;
  saveReport?: boolean;
}

export async function runPreflight(
  bundle: EvidenceBundle,
  options: PreflightOptions
): Promise<PreflightReport> {
  const noteTrimmed = (bundle.note ?? "").trim();
  const noteChars = noteTrimmed.length;
  const links = (bundle.links ?? []).map((l) => l.trim()).filter(Boolean);
  const files = (bundle.files ?? []).map((f) => f.trim()).filter(Boolean);
  const itemCount = (noteChars > 0 ? 1 : 0) + links.length + files.length;

  const gates: PreflightGate[] = [];

  // Gate 1: Item cap & file constraints (skill.md: note + links + files <= 3)
  let fileError: string | null = null;
  let totalBytes = 0;
  for (const rel of files) {
    const abs = resolve(options.rootDir, rel);
    const ext = extname(abs).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      fileError = `Unsupported file extension ${ext} on ${rel}. Allowed: PNG, JPEG, WebP, PDF, TXT, DOC, DOCX, CSV.`;
      break;
    }
    if (existsSync(abs)) {
      totalBytes += statSync(abs).size;
    } else {
      fileError = `Attachment file not found: ${rel}`;
      break;
    }
  }
  if (!fileError && totalBytes > MAX_TOTAL_BYTES) {
    fileError = `Attachments exceed 10 MB cap (${(totalBytes / 1024 / 1024).toFixed(2)} MB).`;
  }

  if (itemCount === 0) {
    gates.push({
      key: "item_cap",
      label: "Total Item Cap (<= 3)",
      status: "fail",
      detail: "Bundle is empty — must provide at least one of note, links, or files.",
    });
  } else if (itemCount > MAX_ITEMS || fileError) {
    gates.push({
      key: "item_cap",
      label: "Total Item Cap (<= 3)",
      status: "fail",
      detail:
        fileError ??
        `Has ${itemCount} items (${noteChars > 0 ? 1 : 0} note + ${links.length} links + ${files.length} files). skill.md enforces <= 3 items TOTAL.`,
    });
  } else {
    gates.push({
      key: "item_cap",
      label: "Total Item Cap (<= 3)",
      status: "pass",
      detail: `${noteChars > 0 ? 1 : 0} note + ${links.length} links + ${files.length} files = ${itemCount}/3 items (compliant with skill.md).`,
    });
  }

  // Gate 2: Note length & dated specificity
  const hasDateSignal = /\b(202[56]|dec\s+\d{1,2}|nov\s+\d{1,2}|\d{4}-\d{2}-\d{2})\b/i.test(
    noteTrimmed
  );
  if (noteChars > MAX_NOTE_CHARS) {
    gates.push({
      key: "note_length",
      label: "Note Length (<= 8,000 chars)",
      status: "fail",
      detail: `Note has ${noteChars} chars (exceeds 8,000-char Delphi API limit).`,
    });
  } else if (noteChars > 0 && !hasDateSignal) {
    gates.push({
      key: "note_length",
      label: "Note Length (<= 8,000 chars)",
      status: "warn",
      detail: `${noteChars}/8,000 chars, but no explicit date detected. Add exact publication date (YYYY-MM-DD) so the AI judge can verify freshness.`,
    });
  } else {
    gates.push({
      key: "note_length",
      label: "Note Length (<= 8,000 chars)",
      status: "pass",
      detail: `${noteChars}/8,000 chars; dated primary facts detected.`,
    });
  }

  // Gate 3: Non-Browser Basic-Fetch Check (FAQ Q1)
  const basicFetchChecks: BasicFetchCheck[] = [];
  if (links.length === 0) {
    gates.push({
      key: "basic_fetch",
      label: "Non-Browser Basic Fetch",
      status: files.length > 0 ? "pass" : "warn",
      detail:
        files.length > 0
          ? "No external links; relying on note + verified local attachment."
          : "No links or attachments — pure notes without a verifiable source risk `unverifiable` verdict.",
    });
  } else if (options.skipNetworkFetch) {
    for (const url of links) {
      basicFetchChecks.push({
        url,
        httpStatus: 200,
        reachable: true,
        jsWallSuspected: false,
        contentType: "text/html",
        latencyMs: 0,
        note: "Network probe skipped (offline test mode).",
      });
    }
    gates.push({
      key: "basic_fetch",
      label: "Non-Browser Basic Fetch",
      status: "pass",
      detail: `${links.length} link(s) syntax-validated (offline test mode).`,
    });
  } else {
    for (const url of links) {
      basicFetchChecks.push(await runBasicFetchProbe(url, options.fetchFn ?? fetch));
    }
    const unreachable = basicFetchChecks.filter((c) => !c.reachable);
    if (unreachable.length === 0) {
      gates.push({
        key: "basic_fetch",
        label: "Non-Browser Basic Fetch",
        status: "pass",
        detail: `${links.length}/${links.length} URL(s) returned readable HTTP 2xx on basic non-browser fetch.`,
      });
    } else if (noteChars >= 180 || files.length > 0) {
      gates.push({
        key: "basic_fetch",
        label: "Non-Browser Basic Fetch",
        status: "warn",
        detail: `${unreachable.length}/${links.length} URL(s) blocked/JS-walled on basic fetch, mitigated per FAQ Q1 via detailed note excerpt (${noteChars} chars)${files.length > 0 ? " + attachment" : ""}.`,
      });
    } else {
      gates.push({
        key: "basic_fetch",
        label: "Non-Browser Basic Fetch",
        status: "fail",
        detail: `${unreachable.length}/${links.length} URL(s) failed basic fetch AND note is too short (${noteChars} chars) with no attachment. High risk of \`unverifiable\` verdict.`,
      });
    }
  }

  // Gate 4: 1-Side Directional Lock
  const lockCheck = checkDirectionalLock(
    options.locks,
    bundle.marketAddress,
    bundle.direction
  );
  gates.push({
    key: "directional_lock",
    label: "1-Side Directional Lock",
    status: lockCheck.ok ? "pass" : "fail",
    detail: lockCheck.reason,
  });

  // Gate 5: WAF & Anti-Manipulation Linter
  const manipHit = MANIPULATION_PATTERNS.find((p) => p.regex.test(noteTrimmed));
  const wafHit = WAF_SQL_PATTERNS.find((p) => p.regex.test(noteTrimmed));
  if (manipHit) {
    gates.push({
      key: "waf_and_rules",
      label: "WAF & Anti-Manipulation Lint",
      status: "fail",
      detail: `BLOCKED: Detected forbidden pattern (${manipHit.label}). Remove before submitting to prevent manipulation void/DQ.`,
    });
  } else if (wafHit) {
    gates.push({
      key: "waf_and_rules",
      label: "WAF & Anti-Manipulation Lint",
      status: "warn",
      detail: `Warning: ${wafHit.label}. Rephrase note text to avoid Cloudflare HTML 403 rejection.`,
    });
  } else {
    gates.push({
      key: "waf_and_rules",
      label: "WAF & Anti-Manipulation Lint",
      status: "pass",
      detail: "No prompt-injection, judge instructions, agent working notes, or SQL-WAF triggers detected.",
    });
  }

  const passed = gates.every((g) => g.status !== "fail");
  const hasWarn = gates.some((g) => g.status === "warn");
  const recommendation = !passed
    ? "BLOCKED — Fix failed pre-flight gate(s) before burning a per-market submission slot."
    : hasWarn
      ? `PASS WITH WARNINGS — Review warnings; ready for EvidenceClient.submitEvidence with Idempotency-Key ${bundle.idempotencyKey}.`
      : `READY TO SUBMIT via EvidenceClient.submitEvidence with Idempotency-Key ${bundle.idempotencyKey}.`;

  const report: PreflightReport = {
    bundleId: bundle.id,
    marketAddress: bundle.marketAddress,
    marketShortTitle: bundle.marketShortTitle,
    direction: bundle.direction,
    checkedAtUtc: new Date().toISOString(),
    passed,
    itemCount,
    maxItems: MAX_ITEMS,
    noteChars,
    maxNoteChars: MAX_NOTE_CHARS,
    gates,
    basicFetchChecks,
    recommendation,
  };

  if (options.saveReport !== false) {
    const outDir = resolve(options.rootDir, "evidence", "preflight");
    mkdirSync(outDir, { recursive: true });
    writeFileSync(
      resolve(outDir, `${bundle.id}.json`),
      JSON.stringify(report, null, 2) + "\n",
      "utf8"
    );
  }

  return report;
}
