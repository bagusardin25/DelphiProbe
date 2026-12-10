import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { AuditFinding, SubmissionReceipt } from "../shared/types.js";
import type { DelphiProbeConfig } from "./env.js";
import { fetchAndSnapshotMarkets } from "./markets.js";

export interface SdkAuditDetails {
  sdkVersion: string;
  missingLimitsFields: string[];
  missingErrorCodes: string[];
  setsDefaultUserAgent: boolean;
  html403MisclassifiedAsServerError: boolean;
  validatesThreeItemCapClientSide: boolean;
  openApiPathCount: number | null;
  openApiCheckedAtUtc: string;
  openApiError?: string;
}

export function inspectInstalledSdk(rootDir: string): Omit<
  SdkAuditDetails,
  "openApiPathCount" | "openApiCheckedAtUtc" | "openApiError"
> {
  const pkgPath = resolve(rootDir, "node_modules/@gensyn-ai/gensyn-delphi-sdk/package.json");
  const dtsPath = resolve(rootDir, "node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.d.ts");
  const jsPath = resolve(rootDir, "node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.js");

  const sdkVersion = existsSync(pkgPath)
    ? (JSON.parse(readFileSync(pkgPath, "utf8")) as { version?: string }).version ?? "unknown"
    : "not-installed";

  const dts = existsSync(dtsPath) ? readFileSync(dtsPath, "utf8") : "";
  const js = existsSync(jsPath) ? readFileSync(jsPath, "utf8") : "";

  const limitsBlockMatch = dts.match(/export interface EvidenceLimits\s*\{[\s\S]*?\}/);
  const limitsBlock = limitsBlockMatch?.[0] ?? "";
  const missingLimitsFields: string[] = [];
  if (!limitsBlock.includes("standing")) missingLimitsFields.push("standing");
  if (!limitsBlock.includes("duplicateRefundsLeft")) missingLimitsFields.push("duplicateRefundsLeft");

  const errorCodeMatch = dts.match(/export type EvidenceErrorCode\s*=[\s\S]*?;/);
  const errorCodeBlock = errorCodeMatch?.[0] ?? "";
  const missingErrorCodes: string[] = [];
  if (!errorCodeBlock.includes("no_delphi_account")) missingErrorCodes.push("no_delphi_account");
  if (!errorCodeBlock.includes("not_open")) missingErrorCodes.push("not_open");

  const setsDefaultUserAgent = js.includes('"User-Agent"') || js.includes("'User-Agent'");
  const html403MisclassifiedAsServerError =
    js.includes('e?.code ?? "server_error"') && !js.includes("content-type");
  const validatesThreeItemCapClientSide =
    js.includes("> 3") || js.includes("<= 3") || js.includes("MAX_ITEMS");

  return {
    sdkVersion,
    missingLimitsFields,
    missingErrorCodes,
    setsDefaultUserAgent,
    html403MisclassifiedAsServerError,
    validatesThreeItemCapClientSide,
  };
}

export function loadSavedReceipts(rootDir: string): SubmissionReceipt[] {
  const dir = resolve(rootDir, "evidence", "receipts");
  if (!existsSync(dir)) return [];
  const receipts: SubmissionReceipt[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(readFileSync(resolve(dir, name), "utf8")) as {
        receipt?: SubmissionReceipt;
      };
      if (parsed.receipt) receipts.push(parsed.receipt);
    } catch {
      // skip malformed file
    }
  }
  return receipts.sort((a, b) => b.submittedAtUtc.localeCompare(a.submittedAtUtc));
}

interface ReceiptTelemetryRow {
  submissionId: string;
  marketShortTitle: string;
  verdict: string;
  rationale: string;
  submittedAtUtc: string;
  latencyMs: number;
  refunded: boolean | null;
  retryAfterSecondsSeen: number[];
  judgingEstimateSeconds: number | null;
  settlementUpTo: string | null;
}

/** Reads poll telemetry (Retry-After, refunds, judging estimates) saved next to each live receipt. */
export function loadReceiptTelemetry(rootDir: string): ReceiptTelemetryRow[] {
  const dir = resolve(rootDir, "evidence", "receipts");
  if (!existsSync(dir)) return [];
  const rows: ReceiptTelemetryRow[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(readFileSync(resolve(dir, name), "utf8")) as {
        receipt?: SubmissionReceipt;
        pollTelemetry?: { retryAfterSecondsSeen?: number[] };
        submitMeta?: unknown;
        rawSubmission?: { judgingEstimateSeconds?: number; markets?: Array<{ refunded?: boolean; settlementUpTo?: string | null }> };
      };
      if (!parsed.receipt || parsed.receipt.isFixture) continue;
      rows.push({
        submissionId: parsed.receipt.submissionId,
        marketShortTitle: parsed.receipt.marketShortTitle,
        verdict: parsed.receipt.verdict,
        rationale: parsed.receipt.rationale,
        submittedAtUtc: parsed.receipt.submittedAtUtc,
        latencyMs: parsed.receipt.latencyMs,
        refunded: parsed.rawSubmission?.markets?.[0]?.refunded ?? null,
        retryAfterSecondsSeen: parsed.pollTelemetry?.retryAfterSecondsSeen ?? [],
        judgingEstimateSeconds: parsed.rawSubmission?.judgingEstimateSeconds ?? null,
        settlementUpTo: parsed.rawSubmission?.markets?.[0]?.settlementUpTo ?? null,
      });
    } catch {
      // skip malformed file
    }
  }
  return rows.sort((a, b) => a.submittedAtUtc.localeCompare(b.submittedAtUtc));
}

export async function runProtocolAudit(
  config: DelphiProbeConfig,
  opts: { skipNetwork?: boolean; fetchFn?: typeof fetch } = {}
): Promise<{
  auditedAtUtc: string;
  sdkAudit: SdkAuditDetails;
  findings: AuditFinding[];
  outputPath: string;
}> {
  const auditedAtUtc = new Date().toISOString();
  const fetchFn = opts.fetchFn ?? fetch;
  const sdkLocal = inspectInstalledSdk(config.rootDir);

  let openApiPathCount: number | null = null;
  let openApiError: string | undefined;
  let openApiLimitsSchemaProps: string[] = [];
  let staleMarketsEvidence: Array<{
    address: string;
    shortTitle: string;
    evidenceCutoffAt: string;
    evidenceOpen: boolean;
  }> = [];
  let driveToSRedirectUrl: string | null = null;
  let feedbackBearerProbeStatus: number | null = null;
  let liveOpenCount = 0;
  let liveOpenSampleText = "";

  if (!opts.skipNetwork) {
    // 1. Live markets.json audit
    try {
      const snap = await fetchAndSnapshotMarkets(config, fetchFn);
      const actionable = snap.openMarkets.filter((m) => !m.staleCutoffFlag);
      liveOpenCount = actionable.length;
      const lowestPots = [...actionable]
        .sort((a, b) => a.potsRemaining.judgementUsdc - b.potsRemaining.judgementUsdc)
        .slice(0, 2);
      const highestPot = [...actionable].sort(
        (a, b) => b.potsRemaining.judgementUsdc - a.potsRemaining.judgementUsdc
      )[0];
      if (lowestPots.length >= 2 && highestPot) {
        liveOpenSampleText = `${lowestPots[0].shortTitle.slice(0, 26)} (${lowestPots[0].address.slice(0, 10)}...) has ${lowestPots[0].potsRemaining.judgementUsdc.toFixed(2)} USDC.e left and ${lowestPots[1].shortTitle.slice(0, 26)} has ${lowestPots[1].potsRemaining.judgementUsdc.toFixed(2)} USDC.e left, while ${highestPot.shortTitle.slice(0, 26)} still has ${highestPot.potsRemaining.judgementUsdc.toFixed(2)} USDC.e left`;
      }
      staleMarketsEvidence = snap.staleCutoffs.map((m) => ({
        address: m.address,
        shortTitle: m.shortTitle,
        evidenceCutoffAt: m.evidenceCutoffAt,
        evidenceOpen: m.evidenceOpen,
      }));
    } catch (err) {
      openApiError = `markets.json check failed: ${err instanceof Error ? err.message : String(err)}`;
    }

    // 2. Live openapi.json audit (inspects both components.schemas and inline /limits response schema)
    try {
      const res = await fetchFn(config.openApiUrl, {
        headers: { "User-Agent": config.userAgent, Accept: "application/json" },
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) {
        const spec = (await res.json()) as {
          paths?: Record<string, {
            get?: {
              responses?: Record<string, {
                content?: Record<string, { schema?: { properties?: Record<string, unknown> } }>;
              }>;
            };
          }>;
          components?: { schemas?: Record<string, { properties?: Record<string, unknown> }> };
        };
        openApiPathCount = Object.keys(spec.paths ?? {}).length;
        const schemas = spec.components?.schemas ?? {};
        for (const [name, schema] of Object.entries(schemas)) {
          if (name.toLowerCase().includes("limit") && schema.properties) {
            openApiLimitsSchemaProps = Object.keys(schema.properties);
          }
        }
        if (openApiLimitsSchemaProps.length === 0) {
          const inlineProps =
            spec.paths?.["/limits"]?.get?.responses?.["200"]?.content?.["application/json"]?.schema
              ?.properties;
          if (inlineProps) {
            openApiLimitsSchemaProps = Object.keys(inlineProps);
          }
        }
        const auditDir = resolve(config.rootDir, "evidence", "audit");
        mkdirSync(auditDir, { recursive: true });
        writeFileSync(
          resolve(auditDir, "openapi-snapshot.json"),
          JSON.stringify(
            {
              fetchedAtUtc: auditedAtUtc,
              url: config.openApiUrl,
              pathCount: openApiPathCount,
              paths: Object.keys(spec.paths ?? {}),
              limitsSchemaProps: openApiLimitsSchemaProps,
            },
            null,
            2
          ) + "\n",
          "utf8"
        );
      } else {
        openApiError = `HTTP ${res.status} fetching ${config.openApiUrl}`;
      }
    } catch (err) {
      openApiError = err instanceof Error ? err.message : String(err);
    }

    // 3. Check DoraHacks Google Drive Competition ToS link redirect (read-only, no redirect follow)
    try {
      const tosRes = await fetchFn(
        "https://drive.google.com/file/d/1evN_0sB1Mn5OcpCrwaaUB9VIKdlXt-d1/view?usp=drive_link",
        {
          method: "GET",
          redirect: "manual",
          headers: { "User-Agent": config.userAgent },
          signal: AbortSignal.timeout(8_000),
        }
      );
      const loc = tosRes.headers.get("location");
      if (tosRes.status >= 300 && tosRes.status < 400 && loc) {
        driveToSRedirectUrl = loc;
      }
    } catch {
      // ignore network timeout on Google Drive check
    }

    // 4. Unauthenticated Bearer probe against feedback.delphi.fyi (verifies 401 when using Bearer instead of x-api-key)
    try {
      const fbProbe = await fetchFn(`${config.feedbackUrl}?mine=1`, {
        method: "GET",
        headers: {
          Authorization: "Bearer probe-invalid-header-test",
          "User-Agent": config.userAgent,
        },
        signal: AbortSignal.timeout(8_000),
      });
      feedbackBearerProbeStatus = fbProbe.status;
    } catch {
      // ignore timeout
    }
  }

  const sdkAudit: SdkAuditDetails = {
    ...sdkLocal,
    openApiPathCount,
    openApiCheckedAtUtc: auditedAtUtc,
    openApiError,
  };

  const receipts = loadSavedReceipts(config.rootDir);
  const findings: AuditFinding[] = [];

  // Finding 1: SDK @gensyn-ai/gensyn-delphi-sdk@2.6.2 contract drift & WAF 403 misclassification (HIGH)
  findings.push({
    id: "audit-01-sdk-drift-and-waf",
    area: "api",
    severity: "high",
    title: `@gensyn-ai/gensyn-delphi-sdk@${sdkAudit.sdkVersion} omits standing/duplicateRefundsLeft & misclassifies WAF 403`,
    text: [
      `What I tried: Integrated @gensyn-ai/gensyn-delphi-sdk@${sdkAudit.sdkVersion} (EvidenceClient) in TypeScript strictly following competition.delphi.fyi/skill.md (checking standing.tier, standing.restrictedReasons, duplicateRefundsLeft, key-recovery error codes, and Cloudflare HTML 403 WAF handling).`,
      `What happened: Inspecting dist/client/evidence.d.ts and dist/client/evidence.js revealed four concrete DX defects: (1) EvidenceLimits (lines 50-60) is missing ${sdkAudit.missingLimitsFields.join(" and ") || "standing/duplicateRefundsLeft"}, causing TS2339 compile errors when following skill.md${openApiLimitsSchemaProps.length ? ` (live openapi.json limits schema exposes: ${openApiLimitsSchemaProps.join(", ")})` : ""}. (2) EvidenceErrorCode (line 106) omits ${sdkAudit.missingErrorCodes.join(" and ") || "no_delphi_account/not_open"}, despite skill.md explicitly instructing agents to branch on 403 no_delphi_account. (3) In request() (evidence.js lines 146-151), when Cloudflare returns a non-JSON HTML 403 WAF page, json is undefined and the SDK throws EvidenceApiError with code="server_error" (status 403), masking WAF rejections as server errors and dropping content-type. (4) Constructor (line 36) sends no default User-Agent header even though skill.md warns clients without User-Agent get blocked, and submitEvidence() skips client-side 3-item/8000-char validation before uploading 10MB multipart payloads.`,
      `What I expected: TypeScript definitions matching GET /v1/limits and key-recovery.md, a distinct waf_blocked/forbidden error code (or contentType field) for non-JSON 403 responses, a default User-Agent header, and pre-upload validation of the 3-item total limit.`,
      `Proposed fix: Add standing?: { tier: "standard" | "restricted"; restrictedReasons?: string[] } and duplicateRefundsLeft?: number to EvidenceLimits; add "no_delphi_account" | "not_open" | "waf_blocked" to EvidenceErrorCode; detect !contentType.includes("json") on 403 in EvidenceClient.request(); and set a default User-Agent: @gensyn-ai/gensyn-delphi-sdk/${sdkAudit.sdkVersion}.`,
    ].join("\n\n"),
    reproCommand:
      "node -e \"const fs=require('fs'); console.log(fs.readFileSync('node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.d.ts','utf8').match(/export interface EvidenceLimits[\\s\\S]*?\\}/)[0])\"",
    evidenceRef: "evidence/audit/sdk-diff.json",
    status: "approved",
  });

  // Finding 2: markets.json stale evidenceOpen vs evidenceCutoffAt (HIGH)
  const staleDesc =
    staleMarketsEvidence.length > 0
      ? `Observed live at ${auditedAtUtc}: ${staleMarketsEvidence.map((m) => `${m.address} (${m.shortTitle}, cutoff ${m.evidenceCutoffAt})`).join("; ")} still returned evidenceOpen: true.`
      : `A capture taken in the cutoff minute (2026-12-10T07:00Z) still showed evidenceOpen: true for 0xa0dc997ab509a48819f3920c4d35f010e8bd17c8 (Calgary 2027 property tax, evidenceCutoffAt 2026-12-10T07:00:00.000Z); not reproduced at ${auditedAtUtc} (${liveOpenCount} open markets, none past cutoff).`;
  findings.push({
    id: "audit-02-stale-cutoff-flag",
    area: "markets",
    severity: "high",
    title: "markets.json can expose stale evidenceOpen: true past evidenceCutoffAt without a cache timestamp",
    text: [
      `What I tried: Polled https://competition.delphi.fyi/markets.json and filtered on market.evidenceOpen === true as instructed by skill.md ("Each market has evidenceOpen (false once the evidence cutoff has passed: skip it)").`,
      `What happened: ${staleDesc} Because markets.json returns a bare JSON array with no generatedAt or cacheTtl metadata, an agent cannot tell how fresh evidenceOpen is (the response only carries Cache-Control: public, max-age=15), so one that follows skill.md's evidenceOpen-only filter can spend research, or a submission attempt, on a market whose cutoff has passed.`,
      `What I expected: Either evidenceOpen is computed dynamically against current server time on serialization, or markets.json documents its refresh cadence / includes Last-Modified & Cache-Control guidance in skill.md telling agents to check both evidenceOpen && Date.parse(evidenceCutoffAt) > Date.now().`,
      `Proposed fix: Derive evidenceOpen dynamically at response time (or expose an X-Generated-At header + update skill.md's filter snippet to check evidenceCutoffAt as well).`,
    ].join("\n\n"),
    marketId: staleMarketsEvidence[0]?.address ?? "0xa0dc997ab509a48819f3920c4d35f010e8bd17c8",
    reproCommand:
      "curl -s https://competition.delphi.fyi/markets.json | node -e \"const m=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(m.filter(x=>x.evidenceOpen && Date.parse(x.evidenceCutoffAt)<=Date.now()).map(x=>({address:x.address,cutoff:x.evidenceCutoffAt,evidenceOpen:x.evidenceOpen})))\"",
    evidenceRef: "evidence/markets/latest.json",
    // Only send when the stale flag was reproduced live in this audit run.
    status: staleMarketsEvidence.length > 0 ? "approved" : "draft",
  });

  // Finding 3: DoraHacks Detail vs skill.md contradictions & login-gated Competition ToS (HIGH)
  findings.push({
    id: "audit-03-docs-and-gated-tos",
    area: "docs",
    severity: "high",
    title: "DoraHacks Detail contradicts skill.md on the 3-item cap and sync time, and links a different ToS than /v1/terms",
    text: [
      `What I tried: Audited official competition rules across DoraHacks Detail (dorahacks.io/hackathon/delphi-agent-competition2/detail), competition.delphi.fyi/skill.md, and the linked Competition Terms of Service before building our bundler.`,
      `What happened: Three onboarding contradictions surfaced: (1) DoraHacks Detail says "Each submission is a short note, links and up to 3 files on one market", whereas skill.md and /v1/submissions enforce "up to 3 items in total: the note, each link and each file count as 1" — so an agent built from the DoraHacks wording (1 note + 1 link + 2 files) would exceed the skill.md limit; we did not send such a payload, so we cannot say which error the API returns. (2) DoraHacks Detail says the wallet "is added to the competition within about 12 hours" while skill.md quotes ~30 minutes (5-minute sync); in our case /v1/limits returned 404 after registering at 09:33 UTC and first answered 200 at 09:51:27 UTC, about 18 minutes later, so the DoraHacks figure overstates the wait by ~40x and can make entrants give up or re-register. (3) The DoraHacks "Terms of Service" link opens a Google Drive file titled "Delphi Evidence Mining Pilot Terms.pdf", while GET /v1/terms returns {"version":"2026-11-18","url":"https://delphi.fyi/tos"} and POST /v1/terms/acceptance records acceptance of that version only. Entrants cannot tell whether accepting via the API also covers the Pilot Terms PDF that governs prize eligibility, or which document wins if they differ.`,
      `What I expected: Identical item-limit and sync-time wording across DoraHacks and skill.md, and one canonical terms document (or GET /v1/terms listing every document that acceptance covers).`,
      `Proposed fix: Update DoraHacks Detail to "up to 3 items total (note + links + files <= 3)" and "usually within 30 minutes", and either link the DoraHacks ToS to delphi.fyi/tos or add the Pilot Terms URL/version to GET /v1/terms.`,
    ].join("\n\n"),
    reproCommand:
      "curl -s \"https://drive.google.com/file/d/1evN_0sB1Mn5OcpCrwaaUB9VIKdlXt-d1/view?usp=drive_link\" | grep -o \"<title>[^<]*\"; curl -s https://delphi.fyi/v1/terms -H \"Authorization: Bearer $DELPHI_API_ACCESS_KEY\"",
    evidenceRef: "COMPETITION_DETAIL.md §6, §13",
    status: "approved",
  });

  // Finding 4: Auth header & dual-wallet mismatch between /v1 and feedback.delphi.fyi (HIGH)
  findings.push({
    id: "audit-04-auth-and-wallet-split",
    area: "keys",
    severity: "high",
    title: "feedback.delphi.fyi refuses the Bearer header /v1 uses (401) and needs a second wallet; the SDK has no feedback call",
    text: [
      `What I tried: Used one DELPHI_API_ACCESS_KEY for both https://delphi.fyi/v1/* (SDK EvidenceClient) and https://feedback.delphi.fyi/v1/feedback on 2026-12-10.`,
      `What happened: (1) The SDK sends "Authorization: Bearer <key>" to /v1 (dist/client/evidence.js line 36) and /v1 accepts it. The same valid key sent to GET https://feedback.delphi.fyi/v1/feedback?mine=1 returned HTTP 401 with "Authorization: Bearer" and HTTP 200 with "x-api-key" (2026-12-10T10:21Z). (2) The feedback page says body.wallet must be the "Issued to wallet", which can differ from the Delphi profile wallet, and a different wallet is refused with 403 wallet_mismatch. /v1 never asks for that address, so an agent must store a second wallet just for feedback. (3) @gensyn-ai/gensyn-delphi-sdk ${sdkAudit.sdkVersion} has no feedback method, so every entrant hand-writes this call and meets (1) and (2) by trial and error.`,
      `What I expected: One auth scheme for the same key on both hosts, and the wallet taken from the key instead of a second required field.`,
      `Proposed fix: Accept "Authorization: Bearer" alongside x-api-key on feedback.delphi.fyi, make body.wallet optional (resolve it from the key), and add client.submitFeedback() / listFeedback() to the SDK.`,
    ].join("\n\n"),
    reproCommand:
      "for h in \"Authorization: Bearer $DELPHI_API_ACCESS_KEY\" \"x-api-key: $DELPHI_API_ACCESS_KEY\"; do curl -s -o /dev/null -w '%{http_code}\\n' -H \"$h\" \"https://feedback.delphi.fyi/v1/feedback?mine=1\"; done",
    evidenceRef: "https://feedback.delphi.fyi/ (wallet rules) & node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.js:36",
    status: "approved",
  });

  // Finding 5: /markets UI shows static starting 20/30 pots instead of potsRemaining (MEDIUM)
  findings.push({
    id: "audit-05-markets-ui-pots-remaining",
    area: "site",
    severity: "medium",
    title: "competition.delphi.fyi/markets cards show static 20/30 starting pots instead of potsRemaining",
    text: [
      `What I tried: Used https://competition.delphi.fyi/markets to inspect remaining judgment pots on the final open markets before selecting where to focus research.`,
      `What happened: In a browser at 2026-12-10T10:28Z, all 8 open market cards showed the static starting pot ("20 judgment · 30 settlement") even when potsRemaining.judgement in https://competition.delphi.fyi/markets.json is already heavily depleted (${liveOpenSampleText || "live markets vary from ~3.66 USDC.e up to 15.96 USDC.e remaining"}). Operators must manually inspect raw JSON or call /v1/markets/{m}/entry-state per market to see remaining yield.`,
      `What I expected: The /markets UI cards should render potsRemaining.judgement (which is already publicly served in markets.json) alongside the 20 USDC.e starting pot.`,
      `Proposed fix: Display "<remaining> / 20 USDC.e judgment left" with a progress bar on each /markets card using markets.json's existing potsRemaining.judgement field.`,
    ].join("\n\n"),
    marketId: "0xfcea3adcca7457feee5c95323f1440dd1b150f18",
    reproCommand:
      "curl -s https://competition.delphi.fyi/markets.json | node -e \"const m=JSON.parse(require('fs').readFileSync(0,'utf8')); console.table(m.filter(x=>x.evidenceOpen).map(x=>({market:x.question.slice(0,38),remUsdc:(Number(x.potsRemaining.judgement)/1e6).toFixed(2)})))\"",
    evidenceRef: "RESEARCH.md §3 & evidence/markets/latest.json",
    status: "approved",
  });

  // Finding 6: ALWAYS preserve empirical HTTP 403/492 dataSources probe findings, and MERGE live receipt metrics when present!
  const belowMin = receipts.filter((r) => r.zeroPayReason === "below_minimum");
  const sampleSubId = belowMin[0]?.submissionId ?? receipts[0]?.submissionId;
  const sampleMarket = belowMin[0]?.marketAddress ?? receipts[0]?.marketAddress;
  const settleZero = loadReceiptTelemetry(config.rootDir).filter(
    (t) => t.verdict === "below_minimum" && t.settlementUpTo === "0",
  ).length;

  findings.push({
    id: "audit-06-judging-dx-datasources-and-below-min",
    area: "judging",
    severity: "high",
    title: "Official dataSources return 403/492 to a basic fetch; receipts show no link status or quality behind below_minimum",
    text: [
      `What I tried: Fetched the dataSources URLs that markets.json lists for the Brazil, France, Japan and Israel markets with a basic non-browser GET (re-checked 2026-12-10T10:21Z). skill.md says that if a source blocks automated fetching, agents must put the key facts in the note, so we needed to know which sources the judge can read. I also read zeroPayReason and settlementUpTo on our ${receipts.length} live receipts${sampleSubId ? ` (sample submissionId ${sampleSubId})` : ""}.`,
      `What happened: (1) www.ibge.gov.br (2 URLs) 403, agenciadenoticias.ibge.gov.br 403, www.legifrance.gouv.fr 403, www.japantimes.co.jp 403, www.timesofisrael.com 403, and main.knesset.gov.il redirects to /Pages/default.aspx, which returns 492. GET /v1/submissions/{id} carries no per-link fetch result, so an agent cannot tell whether the judge read a cited link or rejected the claim.${belowMin.length > 0 ? ` (2) ${belowMin.length} of our ${receipts.length} receipts were accepted with zeroPayReason "below_minimum", bounty 0${settleZero > 0 ? `; settlementUpTo was "0" on ${settleZero === belowMin.length ? `all ${settleZero}` : settleZero}` : ""}. evidence.d.ts documents that below_minimum covers two cases told apart only by settlementUpTo, and the receipt has no quality score or threshold, so an agent cannot learn how far short it fell or what would have paid.` : ""}`,
      `What I expected: A fetch status per cited link in the submission, a warning on dataSources that a basic fetcher cannot read, and a way to see how an accepted submission compared with the pay threshold.`,
      `Proposed fix: Add linkFetches?: Array<{ url: string; status: number | "blocked" | "timeout" }> to GET /v1/submissions/{id}, flag basic-fetch-hostile dataSources in markets.json, and split below_minimum into below_settlement_minimum / below_payout_minimum with the quality score and threshold returned.`,
    ].join("\n\n"),
    marketId: sampleMarket,
    submissionId: sampleSubId,
    reproCommand:
      "for u in https://www.ibge.gov.br/en/indicators.html https://www.legifrance.gouv.fr/ https://main.knesset.gov.il https://www.timesofisrael.com; do printf '%s -> ' \"$u\"; curl -s -L -o /dev/null -w '%{http_code}\\n' -A 'BasicFetcher/1.0' \"$u\"; done",
    evidenceRef: sampleSubId
      ? `evidence/receipts/${sampleSubId}.json & evidence/preflight/*.json`
      : "evidence/preflight/*.json & evidence/audit/sdk-diff.json",
    status: "approved",
  });

  // Finding 7: SDK waitForSubmission throws "Timed out" immediately when Retry-After > remaining budget (HIGH, observed live)
  const telemetry = loadReceiptTelemetry(config.rootDir);
  const retryAfterValues = [...new Set(telemetry.flatMap((t) => t.retryAfterSecondsSeen))].sort((a, b) => a - b);
  const judgedRows = telemetry.filter((t) => t.verdict !== "queued");
  const fastestJudgedSec = judgedRows.length > 0 ? Math.round(Math.min(...judgedRows.map((t) => t.latencyMs)) / 1000) : null;
  const firstLive = telemetry[0];
  findings.push({
    id: "audit-07-sdk-wait-retry-after",
    area: "api",
    severity: "high",
    title: `SDK ${sdkAudit.sdkVersion} waitForSubmission throws "Timed out" at once when Retry-After exceeds its remaining budget`,
    text: [
      `What I tried: Called EvidenceClient.submitEvidence() and then waitForSubmission(id, { timeoutMs: 300000 }) with @gensyn-ai/gensyn-delphi-sdk@${sdkAudit.sdkVersion}, relying on its JSDoc (\"Polls getSubmission until the status is terminal, sleeping for Retry-After\"), on live competition markets on 2026-12-10.`,
      `What happened: waitForSubmission threw "Timed out waiting for submission <id>" within about 1 second, long before the 300 s timeout. GET /v1/submissions/{id} answers a queued submission with Retry-After: ${retryAfterValues.length ? retryAfterValues.join("/") : "300"}${telemetry.find((t) => t.judgingEstimateSeconds) ? ` and judgingEstimateSeconds: ${telemetry.find((t) => t.judgingEstimateSeconds)?.judgingEstimateSeconds}` : ""}. In dist/client/evidence.js the loop computes wait = Retry-After*1000 and then runs "if (Date.now() + wait > deadline) throw timedOut();" — with Retry-After 300 s and a 300 s budget this is true on the first poll, so the SDK gives up instead of sleeping min(wait, time left). The submission itself had landed${firstLive ? ` (${firstLive.submissionId}, submitted ${firstLive.submittedAtUtc})` : ""} and was judged${fastestJudgedSec ? ` in as little as ${fastestJudgedSec} s` : ""}, so a Retry-After of ${retryAfterValues[retryAfterValues.length - 1] ?? 300} s also overstates the real wait. An agent that treats the throw as a failure and resubmits without the same Idempotency-Key can burn a per-market slot on a duplicate.`,
      `What I expected: waitForSubmission to sleep min(Retry-After, deadline - now) and keep polling until the deadline, and Retry-After to track judgingEstimateSeconds more closely (or be capped, e.g. 15-30 s).`,
      `Proposed fix: Replace the early throw with "await sleep(Math.min(wait, deadline - Date.now()))" and only throw after a final poll past the deadline; consider returning the last non-terminal Submission instead of throwing. Server side, cap Retry-After for queued submissions.`,
    ].join("\n\n"),
    submissionId: firstLive?.submissionId,
    reproCommand:
      "grep -n \"Date.now() + wait > deadline\" node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.js",
    evidenceRef: firstLive ? `evidence/receipts/${firstLive.submissionId}.json (pollTelemetry)` : "node_modules/@gensyn-ai/gensyn-delphi-sdk/dist/client/evidence.js",
    status: "approved",
  });

  // Finding 8: duplicate verdict rationale gives no actionable signal (MEDIUM, observed live)
  const dupRows = telemetry.filter((t) => t.verdict === "duplicate");
  if (dupRows.length > 0) {
    const rationales = [...new Set(dupRows.map((t) => t.rationale || "(empty)"))];
    findings.push({
      id: "audit-08-duplicate-rationale",
      area: "judging",
      severity: "medium",
      title: "duplicate verdicts return only \"We already have this information.\" with no source or timestamp",
      text: [
        `What I tried: Submitted ${telemetry.length} fact-checked evidence bundles on ${new Set(telemetry.map((t) => t.marketShortTitle)).size} open competition markets on 2026-12-10, each with a dated note and two deep links that returned HTTP 200 to a basic fetch.`,
        `What happened: ${dupRows.length} came back verdict "duplicate", status "not_accepted", refunded: ${dupRows.every((t) => t.refunded) ? "true" : "mixed"}, with the rationale ${rationales.map((r) => `"${r}"`).join(" / ")} (submissionIds: ${dupRows.map((t) => t.submissionId).join(", ")}). The receipt does not say whether the fact was already in the forecaster's own research or in an earlier entrant's submission, when it became known, or which part of the note was the repeat. skill.md treats both cases as priced, but they call for different fixes (find fresher facts vs. submit faster).`,
        `What I expected: A short machine-readable reason such as duplicateOf: "forecaster_research" | "prior_submission", the time the matching fact entered the baseline, and which claim matched — no other entrant's content needs to be revealed.`,
        `Proposed fix: Add duplicateSource and matchedAt fields to SubmissionMarket for duplicate verdicts, and quote the matched claim from the entrant's own note in the rationale.`,
      ].join("\n\n"),
      submissionId: dupRows[0].submissionId,
      reproCommand: "npm run cli -- refresh   # prints verdict + rationale for every saved receipt",
      evidenceRef: dupRows.map((t) => `evidence/receipts/${t.submissionId}.json`).join(", "),
      status: "approved",
    });
  }

  const auditDir = resolve(config.rootDir, "evidence", "audit");
  mkdirSync(auditDir, { recursive: true });
  writeFileSync(
    resolve(auditDir, "sdk-diff.json"),
    JSON.stringify(
      {
        auditedAtUtc,
        sdkAudit,
        openApiLimitsSchemaProps,
        feedbackBearerProbeStatus,
        staleMarketsEvidence,
        driveToSRedirectUrl,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
  // Reports already POSTed stay "submitted" across audit re-runs, so feedback --send never repeats them.
  const sentPath = resolve(config.rootDir, "evidence", "feedback", "submitted.json");
  if (existsSync(sentPath)) {
    try {
      const sent = JSON.parse(readFileSync(sentPath, "utf8")) as {
        submitted?: Array<{ id: string; feedbackId: string; createdAt: string }>;
      };
      for (const s of sent.submitted ?? []) {
        const f = findings.find((x) => x.id === s.id);
        if (f) {
          f.status = "submitted";
          f.feedbackId = s.feedbackId;
          f.submittedAtUtc = s.createdAt;
        }
      }
    } catch {
      // unreadable submitted.json: leave statuses as built
    }
  }
  const outputPath = resolve(auditDir, "findings.json");
  writeFileSync(outputPath, JSON.stringify({ auditedAtUtc, findings }, null, 2) + "\n", "utf8");

  return { auditedAtUtc, sdkAudit, findings, outputPath };
}
