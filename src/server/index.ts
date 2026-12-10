import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { DEMO_SNAPSHOT } from "../mocks/demoSnapshot.js";
import { loadConfig } from "../lib/env.js";
import { buildLiveSnapshot } from "../lib/snapshot.js";

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

export function routeApiRequest(
  rootDir: string,
  pathname: string,
  searchParams: URLSearchParams
): { status: number; body: unknown } {
  const config = loadConfig(rootDir);

  if (pathname === "/api/health") {
    const liveSnap = buildLiveSnapshot(rootDir);
    return {
      status: 200,
      body: {
        status: "ok",
        service: "delphi-probe-local-api",
        checkedAtUtc: new Date().toISOString(),
        apiKeyConfigured: Boolean(config.apiKey),
        issuedWalletConfigured: /^0x[a-fA-F0-9]{40}$/.test(config.issuedWallet),
        evidenceMarketsCached: liveSnap.markets.length,
        evidenceReceiptsLogged: liveSnap.receipts.length,
        auditFindingsReady: liveSnap.findings.length,
      },
    };
  }

  if (pathname === "/api/snapshot") {
    const mode = searchParams.get("mode") === "mock" ? "mock" : "live";
    return {
      status: 200,
      body: mode === "mock" ? DEMO_SNAPSHOT : buildLiveSnapshot(rootDir),
    };
  }

  return { status: 404, body: { error: "not_found", path: pathname } };
}

export function startSnapshotServer(rootDir: string = process.cwd(), port = 4319) {
  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    const routed = routeApiRequest(rootDir, url.pathname, url.searchParams);
    sendJson(res, routed.status, routed.body);
  });

  return new Promise<{ server: ReturnType<typeof createServer>; port: number }>((resolvePromise) => {
    server.listen(port, "127.0.0.1", () => {
      const addr = server.address();
      const boundPort = typeof addr === "object" && addr ? addr.port : port;
      resolvePromise({ server, port: boundPort });
    });
  });
}
