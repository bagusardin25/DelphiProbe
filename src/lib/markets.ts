import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { CompetitionMarket } from "../shared/types.js";
import type { DelphiProbeConfig } from "./env.js";
import { loadLocks, normalizeAddress, type DirectionalLockStore } from "./locks.js";

export interface RawDelphiMarket {
  address: string;
  question: string;
  delphiUrl: string;
  category: string;
  categoryLabel: string;
  marketTier: string;
  wave: number;
  status: "open" | "awaiting_settlement" | "settled" | "canceled";
  odds: { yes: number; no: number };
  closesAt: string;
  evidenceCutoffAt: string;
  pots: { judgement: string; settlement: string };
  potsRemaining: { judgement: string; settlement: string };
  evidenceOpen: boolean;
  listedAt: string | null;
  resolutionCriteria?: string;
  dataSources?: string[];
  settled?: unknown;
}

function baseUnitsToUsdc(raw: string | number | undefined): number {
  const n = Number(raw ?? 0);
  if (!Number.isFinite(n)) return 0;
  return Number((n / 1_000_000).toFixed(6));
}

export function deriveShortTitle(question: string): string {
  const cleaned = question.replace(/^Will\s+/i, "").replace(/\?$/, "").trim();
  return cleaned.length > 62 ? `${cleaned.slice(0, 59).trimEnd()}...` : cleaned;
}

export function inferPrimaryLanguage(raw: RawDelphiMarket): string {
  const q = raw.question.toLowerCase();
  if (q.includes("brazil") || q.includes("ibge") || q.includes("ipca")) return "PT-BR";
  if (q.includes("france") || q.includes("49.3") || q.includes("plfss")) return "FR";
  if (q.includes("japan") || q.includes("diet") || q.includes("shugiin")) return "JA";
  if (q.includes("south korea") || q.includes("jo hee-de")) return "KO";
  if (q.includes("knesset") || q.includes("eisenkot")) return "HE";
  if (q.includes("delhi") || q.includes("caqm") || q.includes("grap")) return "EN / HI";
  if (q.includes("node.js")) return "EN / GitHub";
  if (q.includes("fide") || q.includes("gukesh")) return "EN / FIDE";
  if (q.includes("calgary")) return "EN-CA";
  return raw.category === "local_language" ? "LOCAL" : "EN";
}

export function transformMarkets(
  rawList: RawDelphiMarket[],
  nowMs: number = Date.now(),
  locks: DirectionalLockStore = {},
  slotsMax = 3
): CompetitionMarket[] {
  return rawList.map((raw) => {
    const cutoffMs = Date.parse(raw.evidenceCutoffAt);
    const hoursToCutoff = Number(((cutoffMs - nowMs) / 3_600_000).toFixed(2));
    const judgementRem = baseUnitsToUsdc(raw.potsRemaining?.judgement);
    const settlementRem = baseUnitsToUsdc(raw.potsRemaining?.settlement);
    const staleCutoffFlag = Boolean(raw.evidenceOpen && Number.isFinite(cutoffMs) && nowMs >= cutoffMs);
    const potVelocityUsdPerHour =
      raw.evidenceOpen && !staleCutoffFlag && hoursToCutoff > 0.05
        ? Number((judgementRem / hoursToCutoff).toFixed(2))
        : 0;
    const lock = locks[normalizeAddress(raw.address)] ?? null;

    return {
      address: raw.address,
      shortTitle: deriveShortTitle(raw.question),
      question: raw.question,
      delphiUrl: raw.delphiUrl,
      category: raw.category,
      categoryLabel: raw.categoryLabel,
      marketTier: raw.marketTier,
      wave: raw.wave,
      status: raw.status,
      odds: {
        yes: Number(raw.odds?.yes ?? 0.5),
        no: Number(raw.odds?.no ?? 0.5),
      },
      closesAt: raw.closesAt,
      evidenceCutoffAt: raw.evidenceCutoffAt,
      pots: {
        judgementUsdc: baseUnitsToUsdc(raw.pots?.judgement),
        settlementUsdc: baseUnitsToUsdc(raw.pots?.settlement),
      },
      potsRemaining: {
        judgementUsdc: judgementRem,
        settlementUsdc: settlementRem,
      },
      evidenceOpen: Boolean(raw.evidenceOpen),
      listedAt: raw.listedAt ?? null,
      dataSources: Array.isArray(raw.dataSources) ? raw.dataSources : [],
      primaryLanguage: inferPrimaryLanguage(raw),
      hoursToCutoff,
      potVelocityUsdPerHour,
      staleCutoffFlag,
      lockedDirection: lock?.lockedDirection ?? null,
      slotsUsed: lock?.submissionIds.length ?? 0,
      slotsMax,
    };
  });
}

export function rankEvidenceOpenMarkets(markets: CompetitionMarket[]): CompetitionMarket[] {
  return markets
    .filter((m) => m.evidenceOpen)
    .sort((a, b) => {
      if (a.staleCutoffFlag !== b.staleCutoffFlag) return a.staleCutoffFlag ? 1 : -1;
      return b.potVelocityUsdPerHour - a.potVelocityUsdPerHour;
    });
}

export async function fetchAndSnapshotMarkets(
  config: DelphiProbeConfig,
  fetchFn: typeof fetch = fetch
): Promise<{
  fetchedAtUtc: string;
  allMarkets: CompetitionMarket[];
  openMarkets: CompetitionMarket[];
  staleCutoffs: CompetitionMarket[];
  snapshotPath: string;
}> {
  const fetchedAtUtc = new Date().toISOString();
  const res = await fetchFn(config.marketsUrl, {
    headers: {
      "User-Agent": config.userAgent,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch markets.json: HTTP ${res.status}`);
  }
  const raw = (await res.json()) as RawDelphiMarket[];
  const locks = loadLocks(config.rootDir);
  const allMarkets = transformMarkets(raw, Date.parse(fetchedAtUtc), locks);
  const openMarkets = rankEvidenceOpenMarkets(allMarkets);
  const staleCutoffs = openMarkets.filter((m) => m.staleCutoffFlag);

  const outDir = resolve(config.rootDir, "evidence", "markets");
  mkdirSync(outDir, { recursive: true });
  const latestPath = resolve(outDir, "latest.json");
  writeFileSync(
    latestPath,
    JSON.stringify(
      {
        fetchedAtUtc,
        sourceUrl: config.marketsUrl,
        totalMarkets: allMarkets.length,
        evidenceOpenCount: openMarkets.length,
        staleCutoffCount: staleCutoffs.length,
        openMarkets,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  return {
    fetchedAtUtc,
    allMarkets,
    openMarkets,
    staleCutoffs,
    snapshotPath: latestPath,
  };
}
