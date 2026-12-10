import { Fragment, useMemo, useState, type ReactNode } from "react";
import type { CompetitionMarket } from "../../shared/types";
import { LockIcon } from "./Icons";
import { StatusBadge } from "./StatusBadge";

type MarketFilter = "all" | "urgent" | "stale";

interface MarketRadarViewProps {
  markets: CompetitionMarket[];
  onInspectPreflight: (marketAddress: string) => void;
}

function formatWibAndUtc(isoUtc: string): { wib: string; utc: string } {
  const date = new Date(isoUtc);
  const utc = `${date.toISOString().slice(5, 10)} ${date.toISOString().slice(11, 16)} UTC`;
  const wibDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const wib = `${wibDate.toISOString().slice(5, 10)} ${wibDate.toISOString().slice(11, 16)} WIB`;
  return { wib, utc };
}

export function MarketRadarView({
  markets,
  onInspectPreflight,
}: MarketRadarViewProps): ReactNode {
  const [filter, setFilter] = useState<MarketFilter>("all");
  const [expandedAddress, setExpandedAddress] = useState<string | null>(
    markets[0]?.address ?? null
  );

  const filteredMarkets = useMemo(() => {
    const sorted = [...markets].sort((a, b) => {
      if (a.staleCutoffFlag !== b.staleCutoffFlag) return a.staleCutoffFlag ? 1 : -1;
      return b.potVelocityUsdPerHour - a.potVelocityUsdPerHour;
    });
    if (filter === "urgent") {
      return sorted.filter((m) => !m.staleCutoffFlag && m.hoursToCutoff <= 6);
    }
    if (filter === "stale") {
      return sorted.filter((m) => m.staleCutoffFlag);
    }
    return sorted;
  }, [markets, filter]);

  const urgentCount = markets.filter((m) => !m.staleCutoffFlag && m.hoursToCutoff <= 6).length;
  const staleCount = markets.filter((m) => m.staleCutoffFlag).length;

  if (markets.length === 0) {
    return (
      <section className="state-box" aria-live="polite">
        <h2 className="state-title">No open competition markets</h2>
        <p className="state-desc">
          All markets currently report <span className="mono">evidenceOpen: false</span>. Keep the
          Wave-4 watcher running or inspect saved receipts and Feedback Bounty audit findings.
        </p>
      </section>
    );
  }

  return (
    <section className="panel" aria-label="Open competition market radar">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Open Market Radar (Ranked by Pot Velocity)</h2>
          <p className="panel-subtitle">
            Sorted by remaining judgment pot divided by hours to cutoff — prioritizes untouched
            non-English &amp; primary-registry pots first.
          </p>
        </div>
        <div className="filter-pills" role="group" aria-label="Filter markets">
          <button
            type="button"
            className={`pill-btn ${filter === "all" ? "pill-btn--active" : ""}`}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All Listed ({markets.length})
          </button>
          <button
            type="button"
            className={`pill-btn ${filter === "urgent" ? "pill-btn--active" : ""}`}
            aria-pressed={filter === "urgent"}
            onClick={() => setFilter("urgent")}
          >
            Closing &lt; 6h ({urgentCount})
          </button>
          <button
            type="button"
            className={`pill-btn ${filter === "stale" ? "pill-btn--active" : ""}`}
            aria-pressed={filter === "stale"}
            onClick={() => setFilter("stale")}
          >
            Stale Flag Defect ({staleCount})
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Market &amp; Primary Source</th>
              <th>Cutoff (WIB / UTC)</th>
              <th>Judgment Pot Left</th>
              <th>Velocity</th>
              <th>Odds (Y/N)</th>
              <th>Lock &amp; Slots</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredMarkets.map((market) => {
              const isExpanded = expandedAddress === market.address;
              const times = formatWibAndUtc(market.evidenceCutoffAt);
              const potPct = Math.min(
                100,
                Math.round((market.potsRemaining.judgementUsdc / market.pots.judgementUsdc) * 100)
              );

              return (
                <Fragment key={market.address}>
                  <tr className={market.staleCutoffFlag ? "row-stale" : undefined}>
                    <td>
                      <button
                        type="button"
                        className="market-title-btn"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedAddress(isExpanded ? null : market.address)
                        }
                      >
                        {market.shortTitle}
                      </button>
                      <div className="market-sub">
                        <StatusBadge tone="neutral">{market.primaryLanguage}</StatusBadge>
                        <span>{market.categoryLabel}</span>
                        <span className="mono">{market.address.slice(0, 10)}...</span>
                        {market.staleCutoffFlag && (
                          <StatusBadge tone="err" dot>
                            Stale flag (cutoff passed)
                          </StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="mono">
                      <div>{times.wib}</div>
                      <div style={{ color: "var(--ink-3)", fontSize: "11.5px" }}>{times.utc}</div>
                      <div style={{ marginTop: "4px" }}>
                        {market.staleCutoffFlag ? (
                          <StatusBadge tone="err">Cutoff passed</StatusBadge>
                        ) : market.hoursToCutoff <= 6 ? (
                          <StatusBadge tone="warn">~{market.hoursToCutoff.toFixed(1)}h left</StatusBadge>
                        ) : (
                          <StatusBadge tone="neutral">~{market.hoursToCutoff.toFixed(1)}h left</StatusBadge>
                        )}
                      </div>
                    </td>
                    <td className="mono">
                      <div>
                        <strong>${market.potsRemaining.judgementUsdc.toFixed(2)}</strong>{" "}
                        <span style={{ color: "var(--ink-3)" }}>/ $20</span>
                      </div>
                      <div className="pot-bar-track" aria-hidden="true">
                        <div className="pot-bar-fill" style={{ width: `${potPct}%` }} />
                      </div>
                      <div style={{ color: "var(--ink-3)", fontSize: "11px", marginTop: "3px" }}>
                        {potPct}% untouched · +$30 settlement
                      </div>
                    </td>
                    <td className="mono">
                      {market.staleCutoffFlag ? (
                        <span style={{ color: "var(--ink-3)" }}>—</span>
                      ) : (
                        <strong>${market.potVelocityUsdPerHour.toFixed(2)}/h</strong>
                      )}
                    </td>
                    <td className="mono">
                      <div>Y {(market.odds.yes * 100).toFixed(1)}%</div>
                      <div style={{ color: "var(--ink-3)" }}>
                        N {(market.odds.no * 100).toFixed(1)}%
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {market.lockedDirection ? (
                          <StatusBadge tone="accent">
                            <LockIcon /> Locked {market.lockedDirection}
                          </StatusBadge>
                        ) : (
                          <StatusBadge tone="neutral">Unlocked</StatusBadge>
                        )}
                        <span className="mono" style={{ fontSize: "11.5px", color: "var(--ink-3)" }}>
                          Slots: {market.slotsUsed}/{market.slotsMax}
                        </span>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--sm"
                        onClick={() => onInspectPreflight(market.address)}
                      >
                        Preflight
                      </button>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr>
                      <td colSpan={7} style={{ padding: 0 }}>
                        <div className="expanded-detail">
                          <div className="expanded-grid">
                            <div>
                              <div className="detail-label">Exact Resolution Question</div>
                              <div style={{ fontSize: "13px", color: "var(--ink-1)" }}>
                                {market.question}
                              </div>
                              <div
                                className="mono"
                                style={{ fontSize: "11.5px", color: "var(--ink-3)", marginTop: "6px" }}
                              >
                                Address: {market.address} · Tier {market.marketTier} · Wave{" "}
                                {market.wave}
                              </div>
                            </div>
                            <div>
                              <div className="detail-label">Official Primary Data Sources</div>
                              <ul className="source-list">
                                {market.dataSources.map((src) => (
                                  <li key={src}>
                                    <a href={src} target="_blank" rel="noreferrer">
                                      {src}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
