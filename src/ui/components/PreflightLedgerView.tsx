import { useEffect, useState, type ReactNode } from "react";
import type { EvidenceBundle, PreflightReport, SubmissionReceipt } from "../../shared/types";
import { RefreshIcon } from "./Icons";
import { StatusBadge } from "./StatusBadge";

interface PreflightLedgerViewProps {
  bundles: EvidenceBundle[];
  preflights: PreflightReport[];
  receipts: SubmissionReceipt[];
  highlightedMarketAddress: string | null;
}

export function PreflightLedgerView({
  bundles,
  preflights,
  receipts,
  highlightedMarketAddress,
}: PreflightLedgerViewProps): ReactNode {
  const [selectedBundleId, setSelectedBundleId] = useState<string>(bundles[0]?.id ?? "");
  const [visibleGateCount, setVisibleGateCount] = useState<number>(5);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  useEffect(() => {
    if (!highlightedMarketAddress) return;
    const match = bundles.find((b) => b.marketAddress === highlightedMarketAddress);
    if (match) {
      setSelectedBundleId(match.id);
    }
  }, [highlightedMarketAddress]);

  const activeBundle =
    bundles.find((b) => b.id === selectedBundleId) ?? bundles[0] ?? null;
  const activeReport =
    preflights.find((p) => p.bundleId === activeBundle?.id) ?? preflights[0] ?? null;

  function replayPreflightAnimation(): void {
    if (!activeReport) return;
    setIsSimulating(true);
    setVisibleGateCount(0);
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setVisibleGateCount(step);
      if (step >= activeReport.gates.length) {
        window.clearInterval(timer);
        setIsSimulating(false);
      }
    }, 95);
  }

  if (bundles.length === 0 && receipts.length === 0) {
    return (
      <section className="state-box" aria-live="polite">
        <h2 className="state-title">No bundles or receipts recorded yet</h2>
        <p className="state-desc">
          Add a primary-source bundle under <span className="mono">bundles/</span> and run{" "}
          <span className="mono">npm run cli -- preflight</span> before submitting to Delphi.
        </p>
      </section>
    );
  }

  return (
    <div className="split-grid">
      {/* Left: Pre-Flight Validator */}
      <section className="panel" aria-label="Pre-flight evidence validator">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Pre-Flight Validator</h2>
            <p className="panel-subtitle">
              5 compliance gates run locally before burning a per-market submission slot.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={replayPreflightAnimation}
            disabled={isSimulating || !activeReport}
          >
            <RefreshIcon /> {isSimulating ? "Checking..." : "Run Preflight Check"}
          </button>
        </div>

        <div style={{ padding: "12px 18px 0" }}>
          <div className="detail-label">Select Curated Bundle</div>
          <div className="filter-pills" style={{ marginTop: "6px" }}>
            {bundles.map((bundle) => {
              const report = preflights.find((p) => p.bundleId === bundle.id);
              return (
                <button
                  key={bundle.id}
                  type="button"
                  className={`pill-btn ${
                    activeBundle?.id === bundle.id ? "pill-btn--active" : ""
                  }`}
                  aria-pressed={activeBundle?.id === bundle.id}
                  onClick={() => {
                    setSelectedBundleId(bundle.id);
                    setVisibleGateCount(5);
                  }}
                >
                  {bundle.id} ({report?.passed ? "PASS" : "BLOCKED"})
                </button>
              );
            })}
          </div>
        </div>

        {activeReport && activeBundle && (
          <>
            <div className="gate-list" aria-live="polite">
              {activeReport.gates.map((gate, idx) => {
                const pending = idx >= visibleGateCount;
                const tone =
                  gate.status === "pass"
                    ? "ok"
                    : gate.status === "warn"
                      ? "warn"
                      : "err";
                return (
                  <div
                    key={gate.key}
                    className={`gate-item ${
                      !pending && gate.status === "fail" ? "gate-item--fail" : ""
                    } ${!pending && gate.status === "warn" ? "gate-item--warn" : ""} ${
                      pending ? "gate-item--checking" : ""
                    }`}
                  >
                    <div>
                      <div className="gate-name">{gate.label}</div>
                      <div className="gate-detail">
                        {pending ? "Evaluating..." : gate.detail}
                      </div>
                    </div>
                    <StatusBadge tone={pending ? "neutral" : tone}>
                      {pending ? "WAIT" : gate.status.toUpperCase()}
                    </StatusBadge>
                  </div>
                );
              })}
            </div>

            <div className="bundle-preview">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "8px",
                }}
              >
                <span className="detail-label" style={{ marginBottom: 0 }}>
                  Bundle Payload ({activeBundle.direction} · {activeBundle.primaryLanguage})
                </span>
                <span className="mono" style={{ fontSize: "11.5px" }}>
                  Items {activeReport.itemCount}/{activeReport.maxItems} · Chars{" "}
                  {activeReport.noteChars}/{activeReport.maxNoteChars}
                </span>
              </div>
              <div style={{ color: "var(--ink-1)", marginBottom: "8px" }}>
                {activeBundle.note}
              </div>
              <div className="mono" style={{ fontSize: "11.5px", color: "var(--ink-3)" }}>
                Verdict: <strong>{activeReport.recommendation}</strong>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Right: Receipt Ledger */}
      <section className="panel" aria-label="Evidence submission receipt ledger">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Receipt Ledger &amp; Telemetry</h2>
            <p className="panel-subtitle">
              Captured from <span className="mono">EvidenceClient.waitForSubmission()</span> —
              feeds both slot-2/3 refinement and Audit Harness.
            </p>
          </div>
          <StatusBadge tone="neutral">{receipts.length} logged</StatusBadge>
        </div>

        <div className="receipt-list">
          {receipts.map((receipt) => {
            const verdictTone =
              receipt.verdict === "accepted"
                ? "ok"
                : receipt.verdict === "below_minimum" || receipt.verdict === "queued"
                  ? "warn"
                  : "err";
            return (
              <article key={receipt.submissionId} className="receipt-row">
                <div className="receipt-head">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "13px" }}>{receipt.marketShortTitle}</strong>
                    <StatusBadge tone="accent">{receipt.direction}</StatusBadge>
                    {receipt.isFixture && (
                      <StatusBadge tone="warn">Fixture</StatusBadge>
                    )}
                  </div>
                  <StatusBadge tone={verdictTone} dot>
                    {receipt.verdict}
                  </StatusBadge>
                </div>

                <p className="receipt-rationale">{receipt.rationale}</p>

                <div className="receipt-foot mono">
                  <span>
                    ID: {receipt.submissionId} · HTTP {receipt.httpStatus ?? "2xx"} ·{" "}
                    {(receipt.latencyMs / 1000).toFixed(1)}s
                  </span>
                  <span style={{ color: "var(--ink-1)", fontWeight: 600 }}>
                    J ${receipt.judgmentRewardUsdc.toFixed(2)} · Max S $
                    {receipt.maxSettlementUsdc.toFixed(2)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
