import { DEMO_SNAPSHOT } from "../../mocks/demoSnapshot";
import type { DataMode, OpsSnapshot } from "../../shared/types";

export type SimulatedUiState = "normal" | "loading" | "empty" | "error";

// Default to the real /api/snapshot (live Mainnet receipts); set VITE_USE_MOCK=true to start on the labelled demo fixture.
const DEFAULT_USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Matches PRD.md §8: GET /api/snapshot?mode=mock|live
 * Behind VITE_USE_MOCK (default true in P5), returns typed fixture data with
 * realistic latency so loading, empty, and error states are genuinely exercised.
 */
export async function fetchOpsSnapshot(
  requestedMode: DataMode = DEFAULT_USE_MOCK ? "mock" : "live",
  simulatedState: SimulatedUiState = "normal"
): Promise<OpsSnapshot> {
  if (requestedMode === "mock") {
    await sleep(simulatedState === "loading" ? 900 : 180);

    if (simulatedState === "error") {
      throw new Error(
        "HTTP 503 — Local telemetry API unreachable (simulated error state). Run 'npm run cli -- markets' or retry."
      );
    }

    if (simulatedState === "empty") {
      return {
        ...DEMO_SNAPSHOT,
        markets: [],
        bundles: [],
        preflights: [],
        receipts: [],
        findings: [],
        qualification: {
          ...DEMO_SNAPSHOT.qualification,
          judgedSubmissions: 0,
          distinctMarkets: 0,
          qualified: false,
          acceptedCount: 0,
          acceptanceRatePct: 0,
          totalJudgmentUsdc: 0,
          totalMaxSettlementUsdc: 0,
        },
      };
    }

    return structuredClone(DEMO_SNAPSHOT);
  }

  const response = await fetch(`/api/snapshot?mode=live`, {
    headers: { Accept: "application/json" },
  }).catch(() => null);

  if (response && response.ok) {
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      return (await response.json()) as OpsSnapshot;
    }
  }

  // Static hosting fallback (Vercel production build): serves exported live evidence snapshot
  const staticFallback = await fetch(`/evidence-snapshot.json`, {
    headers: { Accept: "application/json" },
  });
  if (staticFallback.ok) {
    return (await staticFallback.json()) as OpsSnapshot;
  }

  throw new Error(
    "Live snapshot unavailable. Run `npm run cli -- serve` locally or switch to Demo Fixture mode."
  );
}

export function isDefaultMockMode(): boolean {
  return DEFAULT_USE_MOCK;
}
