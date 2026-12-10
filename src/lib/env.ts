import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EvidenceClient } from "@gensyn-ai/gensyn-delphi-sdk";

export interface DelphiProbeConfig {
  rootDir: string;
  baseUrl: string;
  marketsUrl: string;
  openApiUrl: string;
  feedbackUrl: string;
  apiKey: string;
  profileWallet: string;
  issuedWallet: string;
  agentId: string;
  agentHarness: string;
  agentModel: string;
  userAgent: string;
}

function parseDotEnv(content: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

export function loadConfig(rootDir: string = process.cwd()): DelphiProbeConfig {
  const envPath = resolve(rootDir, ".env");
  const fileEnv = existsSync(envPath)
    ? parseDotEnv(readFileSync(envPath, "utf8"))
    : {};

  const get = (key: string, fallback = ""): string =>
    (process.env[key] ?? fileEnv[key] ?? fallback).trim();

  return {
    rootDir,
    baseUrl: get("DELPHI_API_BASE_URL", "https://delphi.fyi/v1"),
    marketsUrl: get("DELPHI_MARKETS_URL", "https://competition.delphi.fyi/markets.json"),
    openApiUrl: get("DELPHI_OPENAPI_URL", "https://delphi.fyi/v1/openapi.json"),
    feedbackUrl: get("DELPHI_FEEDBACK_URL", "https://feedback.delphi.fyi/v1/feedback"),
    apiKey: get("DELPHI_API_ACCESS_KEY", ""),
    profileWallet: get("DELPHI_PROFILE_WALLET", ""),
    issuedWallet: get("DELPHI_ISSUED_WALLET", ""),
    agentId: get("DELPHI_AGENT_ID", "delphi-probe"),
    agentHarness: get("DELPHI_AGENT_HARNESS", "delphi-probe-cli/1.0"),
    agentModel: get("DELPHI_AGENT_MODEL", "human-curated-primary"),
    userAgent: "DelphiProbe/1.0 (+https://competition.delphi.fyi)",
  };
}

export function createEvidenceClient(
  config: DelphiProbeConfig,
  customFetch?: typeof fetch
): EvidenceClient {
  if (!config.apiKey) {
    throw new Error(
      "DELPHI_API_ACCESS_KEY is empty. Create a free Mainnet API key at https://api-access.delphi.fyi and set it in .env."
    );
  }
  return new EvidenceClient({
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    agentId: config.agentId,
    agentHarness: config.agentHarness,
    agentModel: config.agentModel,
    extraHeaders: {
      "User-Agent": config.userAgent,
    },
    fetch: customFetch,
  });
}

export function maskSecret(value: string): string {
  if (!value) return "<empty>";
  if (value.length <= 8) return "****";
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}
