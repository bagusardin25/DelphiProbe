import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { DataMode, OpsSnapshot } from "../shared/types";
import {
  fetchOpsSnapshot,
  isDefaultMockMode,
  type SimulatedUiState,
} from "./api/client";
import { FeedbackDossierView } from "./components/FeedbackDossierView";
import {
  FileAuditIcon,
  RadarIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from "./components/Icons";
import { MarketRadarView } from "./components/MarketRadarView";
import { PreflightLedgerView } from "./components/PreflightLedgerView";
import { StatusBadge } from "./components/StatusBadge";

type ActiveTab = "radar" | "preflight" | "feedback";

export function App(): ReactNode {
  const [dataMode, setDataMode] = useState<DataMode>(
    isDefaultMockMode() ? "mock" : "live"
  );
  const [simState, setSimState] = useState<SimulatedUiState>("normal");
  const [activeTab, setActiveTab] = useState<ActiveTab>("radar");
  const [highlightedMarket, setHighlightedMarket] = useState<string | null>(null);

  const [snapshot, setSnapshot] = useState<OpsSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadSnapshot = useCallback(
    async (mode: DataMode, state: SimulatedUiState) => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchOpsSnapshot(mode, state);
        setSnapshot(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load telemetry snapshot.");
        setSnapshot(null);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadSnapshot(dataMode, simState);
  }, [dataMode, simState, loadSnapshot]);

  const openActionableMarkets =
    snapshot?.markets.filter((m) => m.evidenceOpen && !m.staleCutoffFlag) ?? [];
  const totalJudgmentRemaining = openActionableMarkets.reduce(
    (sum, m) => sum + m.potsRemaining.judgementUsdc,
    0
  );
  const totalSettlementRemaining = openActionableMarkets.reduce(
    (sum, m) => sum + m.potsRemaining.settlementUsdc,
    0
  );
  const readyFindingsCount =
    snapshot?.findings.filter((f) => f.status !== "draft").length ?? 0;
  const sentFindingsCount =
    snapshot?.findings.filter((f) => f.status === "submitted").length ?? 0;

  return (
    <div className="app-shell">
      {/* Provenance bar — explicitly labels mock fixture vs live Mainnet data */}
      <div
        className={`provenance-bar ${dataMode === "live" ? "provenance-bar--live" : ""}`}
        role="status"
      >
        <div className="provenance-inner">
          <div className="provenance-left">
            <StatusBadge
              tone={
                dataMode === "live"
                  ? (snapshot?.receipts.length ?? 0) > 0
                    ? "ok"
                    : "accent"
                  : "warn"
              }
              dot
            >
              {dataMode === "live"
                ? (snapshot?.receipts.length ?? 0) > 0
                  ? "LIVE MAINNET EVIDENCE"
                  : "LIVE PUBLIC PROBES · 0 MAINNET RECEIPTS"
                : "DEMO FIXTURE — NOT LIVE"}
            </StatusBadge>
            <span>
              {dataMode === "live"
                ? (snapshot?.receipts.length ?? 0) > 0
                  ? "Showing verified live Mainnet receipts & audit traces."
                  : "Showing real live markets.json, HTTP preflights & SDK audit findings (0 Mainnet receipts logged yet)."
                : "Observed markets.json + audit findings with simulated preflight/receipt fixtures. Zero API key or spend required."}
            </span>
          </div>
          <div className="provenance-controls">
            <label htmlFor="mode-select" style={{ fontWeight: 500 }}>
              Source:
            </label>
            <select
              id="mode-select"
              className="control-select"
              value={dataMode}
              onChange={(e) => setDataMode(e.target.value as DataMode)}
            >
              <option value="mock">Demo Fixture (Mock)</option>
              <option value="live">Live Snapshot (/api/snapshot)</option>
            </select>

            {dataMode === "mock" && (
              <>
                <label htmlFor="state-select" style={{ fontWeight: 500 }}>
                  State:
                </label>
                <select
                  id="state-select"
                  className="control-select"
                  value={simState}
                  onChange={(e) => setSimState(e.target.value as SimulatedUiState)}
                >
                  <option value="normal">Normal</option>
                  <option value="loading">Slow Load</option>
                  <option value="empty">Empty</option>
                  <option value="error">API Error</option>
                </select>
              </>
            )}

            <button
              type="button"
              className="btn btn--sm"
              onClick={() => void loadSnapshot(dataMode, simState)}
            >
              <RefreshIcon /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Top Navigation Header */}
      <header className="top-header">
        <div className="header-inner">
          <div className="header-top">
            <div className="brand-group">
              <div className="brand-mark" aria-hidden="true">
                <RadarIcon size={18} />
              </div>
              <div>
                <h1 className="brand-title">DelphiProbe</h1>
                <p className="brand-sub">
                  Local-language evidence miner &amp; reproducible Feedback Bounty workbench
                </p>
              </div>
            </div>

            <div className="header-meta">
              <div className="meta-chip mono">
                Close: <strong>Dec 12 00:00 WIB</strong> (Dec 11 17:00 UTC)
              </div>
              {snapshot && (
                <div className="meta-chip mono">
                  Tier:{" "}
                  <strong>{snapshot.limits.tier.toUpperCase()}</strong> · Quota{" "}
                  <strong>
                    {snapshot.limits.hourlyRemaining}/{snapshot.limits.hourlyLimit}/h
                  </strong>
                </div>
              )}
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Workbench sections" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "radar"}
              className={`nav-tab ${activeTab === "radar" ? "nav-tab--active" : ""}`}
              onClick={() => setActiveTab("radar")}
            >
              <RadarIcon size={15} />
              Market Radar
              <span className="tab-count mono">{openActionableMarkets.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "preflight"}
              className={`nav-tab ${activeTab === "preflight" ? "nav-tab--active" : ""}`}
              onClick={() => setActiveTab("preflight")}
            >
              <ShieldCheckIcon size={15} />
              Preflight &amp; Receipts
              <span className="tab-count mono">{snapshot?.receipts.length ?? 0}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "feedback"}
              className={`nav-tab ${activeTab === "feedback" ? "nav-tab--active" : ""}`}
              onClick={() => setActiveTab("feedback")}
            >
              <FileAuditIcon size={15} />
              Feedback Audit Dossier
              <span className="tab-count mono">{snapshot?.findings.length ?? 0}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* KPI Strip */}
        <section className="kpi-grid" aria-label="Key competition metrics">
          {loading ? (
            [0, 1, 2, 3].map((idx) => (
              <div key={idx} className="kpi-card">
                <div className="skeleton-line" style={{ width: "55%", marginBottom: "10px" }} />
                <div className="skeleton-line" style={{ width: "75%", height: "24px", marginBottom: "8px" }} />
                <div className="skeleton-line" style={{ width: "85%" }} />
              </div>
            ))
          ) : snapshot ? (
            <>
              <div className="kpi-card">
                <div className="kpi-label">Actionable Open Pots</div>
                <div className="kpi-value mono">
                  ${(totalJudgmentRemaining + totalSettlementRemaining).toFixed(2)}
                </div>
                <div className="kpi-detail mono">
                  ${totalJudgmentRemaining.toFixed(2)} J + ${totalSettlementRemaining.toFixed(0)} S
                  across {openActionableMarkets.length} markets
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Qualification Bar</div>
                <div className="kpi-value mono">
                  {snapshot.qualification.judgedSubmissions}/{snapshot.qualification.minSubmissions}{" "}
                  <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--ink-2)" }}>
                    judged
                  </span>
                </div>
                <div className="kpi-detail">
                  {snapshot.qualification.distinctMarkets}/{snapshot.qualification.minMarkets}{" "}
                  markets ·{" "}
                  <strong style={{ color: snapshot.qualification.qualified ? "var(--ok)" : "var(--warn)" }}>
                    {snapshot.qualification.qualified ? "Qualified" : "In progress"}
                  </strong>
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Precision &amp; Lock Safety</div>
                <div className="kpi-value mono">
                  {snapshot.qualification.acceptanceRatePct.toFixed(0)}%{" "}
                  <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--ink-2)" }}>
                    accepted
                  </span>
                </div>
                <div className="kpi-detail mono">
                  vs 36% field avg · ${snapshot.qualification.totalJudgmentUsdc.toFixed(2)} earned · max ${snapshot.qualification.totalMaxSettlementUsdc.toFixed(2)} settlement · {snapshot.qualification.opposingSideCancellations} lock conflicts
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Feedback Bounties (5 &times; $250)</div>
                <div className="kpi-value mono">
                  {sentFindingsCount > 0 ? sentFindingsCount : readyFindingsCount}/{snapshot.findings.length}{" "}
                  <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--ink-2)" }}>
                    {sentFindingsCount > 0 ? "sent (201)" : "ready"}
                  </span>
                </div>
                <div className="kpi-detail">
                  Reproducible reports targeting <span className="mono">feedback.delphi.fyi</span>
                </div>
              </div>
            </>
          ) : null}
        </section>

        {/* Loading / Error / Active View */}
        {loading ? (
          <section className="panel" style={{ padding: "20px" }} aria-busy="true">
            <div className="skeleton-line" style={{ width: "32%", height: "18px", marginBottom: "16px" }} />
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="skeleton-line"
                style={{ width: "100%", height: "38px", marginBottom: "10px" }}
              />
            ))}
          </section>
        ) : error ? (
          <section className="state-box state-box--error" role="alert">
            <h2 className="state-title" style={{ color: "var(--err)" }}>
              Could not load telemetry snapshot
            </h2>
            <p className="state-desc">{error}</p>
            <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setSimState("normal");
                  void loadSnapshot(dataMode, "normal");
                }}
              >
                Retry Snapshot
              </button>
              {dataMode === "live" && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setDataMode("mock");
                    setSimState("normal");
                  }}
                >
                  Switch to Demo Fixture
                </button>
              )}
            </div>
          </section>
        ) : snapshot ? (
          <>
            {activeTab === "radar" && (
              <MarketRadarView
                markets={snapshot.markets}
                onInspectPreflight={(address) => {
                  setHighlightedMarket(address);
                  setActiveTab("preflight");
                }}
              />
            )}
            {activeTab === "preflight" && (
              <PreflightLedgerView
                bundles={snapshot.bundles}
                preflights={snapshot.preflights}
                receipts={snapshot.receipts}
                highlightedMarketAddress={highlightedMarket}
              />
            )}
            {activeTab === "feedback" && (
              <FeedbackDossierView findings={snapshot.findings} />
            )}
          </>
        ) : null}
      </main>

      <footer className="footer-note">
        <span>
          DelphiProbe · Built on <span className="mono">@gensyn-ai/gensyn-delphi-sdk@^2.4.1</span> ·
          $0 local execution
        </span>
        <span className="mono">
          Snapshot UTC: {snapshot?.generatedAtUtc ?? "—"}
        </span>
      </footer>
    </div>
  );
}
