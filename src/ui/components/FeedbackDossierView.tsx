import { useMemo, useState, type ReactNode } from "react";
import type { AuditFinding, FeedbackArea } from "../../shared/types";
import { CopyIcon } from "./Icons";
import { StatusBadge } from "./StatusBadge";

interface FeedbackDossierViewProps {
  findings: AuditFinding[];
}

const AREA_FILTERS: Array<"all" | FeedbackArea> = [
  "all",
  "markets",
  "docs",
  "keys",
  "site",
  "api",
  "judging",
];

export function FeedbackDossierView({ findings }: FeedbackDossierViewProps): ReactNode {
  const [areaFilter, setAreaFilter] = useState<"all" | FeedbackArea>("all");
  const [selectedId, setSelectedId] = useState<string>(findings[0]?.id ?? "");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleFindings = useMemo(() => {
    if (areaFilter === "all") return findings;
    return findings.filter((f) => f.area === areaFilter);
  }, [findings, areaFilter]);

  const activeFinding =
    visibleFindings.find((f) => f.id === selectedId) ?? visibleFindings[0] ?? null;

  function copyRepro(finding: AuditFinding): void {
    navigator.clipboard?.writeText(finding.reproCommand).catch(() => {});
    setCopiedId(finding.id);
    window.setTimeout(() => setCopiedId(null), 1500);
  }

  if (findings.length === 0) {
    return (
      <section className="state-box" aria-live="polite">
        <h2 className="state-title">No Feedback Bounty findings generated yet</h2>
        <p className="state-desc">
          Run <span className="mono">npm run cli -- audit</span> to scan{" "}
          <span className="mono">markets.json</span>, <span className="mono">openapi.json</span>,
          installed SDK exports, and live <span className="mono">evidence/receipts/</span>.
        </p>
      </section>
    );
  }

  return (
    <div className="dossier-grid">
      {/* Left: Queue */}
      <section className="panel" aria-label="Feedback bounty findings queue">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Feedback Audit Queue</h2>
            <p className="panel-subtitle">
              Target: 5–8 reproducible reports for 5 &times; $250 bounties.
            </p>
          </div>
          <div className="filter-pills" role="group" aria-label="Filter feedback area">
            {AREA_FILTERS.map((area) => (
              <button
                key={area}
                type="button"
                className={`pill-btn ${areaFilter === area ? "pill-btn--active" : ""}`}
                aria-pressed={areaFilter === area}
                onClick={() => setAreaFilter(area)}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        <div>
          {visibleFindings.map((finding) => {
            const sevTone =
              finding.severity === "high"
                ? "err"
                : finding.severity === "medium"
                  ? "warn"
                  : "neutral";
            const statusTone =
              finding.status === "submitted"
                ? "ok"
                : finding.status === "approved"
                  ? "accent"
                  : "neutral";
            return (
              <button
                key={finding.id}
                type="button"
                className={`finding-item ${
                  activeFinding?.id === finding.id ? "finding-item--active" : ""
                }`}
                onClick={() => setSelectedId(finding.id)}
              >
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <StatusBadge tone="neutral">{finding.area}</StatusBadge>
                  <StatusBadge tone={sevTone}>{finding.severity}</StatusBadge>
                  <StatusBadge tone={statusTone}>{finding.status}</StatusBadge>
                </div>
                <div className="finding-title">{finding.title}</div>
                <div className="finding-meta mono">
                  <span>Title {finding.title.length}/120</span>
                  <span>Body {finding.text.length}/4000</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right: Structured Report Detail */}
      <section className="panel" aria-label="Selected feedback report detail">
        {activeFinding ? (
          <>
            <div className="panel-header">
              <div>
                <div style={{ display: "flex", gap: "6px", marginBottom: "6px", flexWrap: "wrap" }}>
                  <StatusBadge tone="accent">POST /v1/feedback · area: {activeFinding.area}</StatusBadge>
                  {activeFinding.marketId && (
                    <StatusBadge tone="neutral">
                      market {activeFinding.marketId.slice(0, 10)}...
                    </StatusBadge>
                  )}
                  {activeFinding.submissionId && (
                    <StatusBadge tone="ok">sub {activeFinding.submissionId}</StatusBadge>
                  )}
                </div>
                <h2 className="panel-title">{activeFinding.title}</h2>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => copyRepro(activeFinding)}
              >
                <CopyIcon /> {copiedId === activeFinding.id ? "Copied" : "Copy Repro"}
              </button>
            </div>

            <div className="report-body">
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  fontSize: "12px",
                  color: "var(--ink-2)",
                }}
                className="mono"
              >
                <span>Title: {activeFinding.title.length}/120 chars</span>
                <span>Text: {activeFinding.text.length}/4000 chars</span>
                <span>Proof: {activeFinding.evidenceRef}</span>
              </div>

              <div>
                <div className="detail-label">Structured Feedback Payload</div>
                <p className="report-text">{activeFinding.text}</p>
              </div>

              <div>
                <div className="detail-label">Minimal Reproduction Command</div>
                <pre className="code-block">{activeFinding.reproCommand}</pre>
              </div>
            </div>
          </>
        ) : (
          <div className="state-box" style={{ border: "none" }}>
            <h2 className="state-title">No findings in this area</h2>
            <p className="state-desc">Select another area filter to inspect queued reports.</p>
          </div>
        )}
      </section>
    </div>
  );
}
