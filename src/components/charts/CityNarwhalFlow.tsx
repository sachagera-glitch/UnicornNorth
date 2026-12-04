"use client";

import { useState, useMemo } from "react";
import { useCurrency } from "../CurrencyContext";
import { normalizeSpecialtySector, type SpecialtySector } from "@/data/sectorTaxonomy";

export interface CityFlowCompany {
  key: string;
  name: string;
  kind: "active" | "former" | "radar";
  industryOrSector: string;
  peakBillions: number;
}

interface Props {
  cityName: string;
  companies: CityFlowCompany[];
  selectedSector: string | null;
  onSelectSector: (sectorId: string | null) => void;
}

interface SectorBucket {
  sector: SpecialtySector;
  companies: CityFlowCompany[];
  count: number;
  unicornPeakBillions: number;
  radarCount: number;
  metricValue: number;
}

export default function CityNarwhalFlow({
  cityName,
  companies,
  selectedSector,
  onSelectSector,
}: Props) {
  const { formatValueShort } = useCurrency();
  const [userMode, setUserMode] = useState<"value" | "count">("value");
  const [hoveredSector, setHoveredSector] = useState<string | null>(null);

  const totalUnicornPeak = useMemo(
    () => companies.reduce((sum, c) => sum + c.peakBillions, 0),
    [companies]
  );

  // For Radar-only hubs (where peak valuation is $0), automatically display by company count
  const effectiveMode: "value" | "count" = totalUnicornPeak > 0 ? userMode : "count";

  const buckets: SectorBucket[] = useMemo(() => {
    const map = new Map<string, SectorBucket>();
    companies.forEach((c) => {
      const sector = normalizeSpecialtySector(c.industryOrSector);
      const existing = map.get(sector.id);
      if (existing) {
        existing.companies.push(c);
        existing.count += 1;
        existing.unicornPeakBillions += c.peakBillions;
        if (c.kind === "radar") existing.radarCount += 1;
      } else {
        map.set(sector.id, {
          sector,
          companies: [c],
          count: 1,
          unicornPeakBillions: c.peakBillions,
          radarCount: c.kind === "radar" ? 1 : 0,
          metricValue: 0,
        });
      }
    });

    const list = Array.from(map.values()).map((b) => {
      b.companies.sort((a, z) => z.peakBillions - a.peakBillions || a.name.localeCompare(z.name));
      const metricValue =
        effectiveMode === "value"
          ? b.unicornPeakBillions > 0
            ? b.unicornPeakBillions
            : 0.35 * b.radarCount
          : b.count;
      return { ...b, metricValue };
    });

    list.sort((a, b) => b.metricValue - a.metricValue || b.count - a.count);
    return list;
  }, [companies, effectiveMode]);

  const totalMetric = useMemo(
    () => buckets.reduce((sum, b) => sum + b.metricValue, 0) || 1,
    [buckets]
  );

  // SVG Sankey Geometry (stacked source slices -> smooth filled Bezier bands -> right sector bars)
  const W = 440;
  const H = 344;
  const TOP_PAD = 18;
  const BOT_PAD = 18;
  const SRC_X = 18;
  const SRC_W = 14;
  const TGT_X = 246;
  const TGT_W = 12;
  const GAP = buckets.length > 6 ? 7 : 10;

  const usableH = H - TOP_PAD - BOT_PAD;
  const totalGaps = Math.max(0, buckets.length - 1) * GAP;
  const barAreaH = Math.max(60, usableH - totalGaps);

  // Guarantee minimum readable bar height (14px) while keeping relative proportions
  const rawHeights = buckets.map((b) => Math.max(14, (b.metricValue / totalMetric) * barAreaH));
  const rawSum = rawHeights.reduce((s, h) => s + h, 0) || 1;
  const scaleFactor = barAreaH / rawSum;
  const targetHeights = rawHeights.map((h) => Math.max(12, h * scaleFactor));

  const totalTargetHeight =
    targetHeights.reduce((s, h) => s + h, 0) + totalGaps;
  const tgtStartY = TOP_PAD + Math.max(0, (usableH - totalTargetHeight) / 2);

  // Source bar height matches sum of target bar heights (stacked seamlessly with no gaps)
  const srcBarH = targetHeights.reduce((s, h) => s + h, 0);
  const srcStartY = TOP_PAD + Math.max(0, (usableH - srcBarH) / 2);

  const flowItems = useMemo(() => {
    let curSrcY = srcStartY;
    let curTgtY = tgtStartY;

    return buckets.map((b, idx) => {
      const h = targetHeights[idx];
      const sy0 = curSrcY;
      const sy1 = curSrcY + h;
      const ty0 = curTgtY;
      const ty1 = curTgtY + h;

      curSrcY += h;
      curTgtY += h + GAP;

      const x0 = SRC_X + SRC_W;
      const x1 = TGT_X;
      const cx = (x0 + x1) / 2;

      const ribbonPath = [
        `M ${x0} ${sy0}`,
        `C ${cx} ${sy0}, ${cx} ${ty0}, ${x1} ${ty0}`,
        `L ${x1} ${ty1}`,
        `C ${cx} ${ty1}, ${cx} ${sy1}, ${x0} ${sy1}`,
        "Z",
      ].join(" ");

      const pct = Math.round((b.metricValue / totalMetric) * 100);
      const metricLabel =
        effectiveMode === "value"
          ? b.unicornPeakBillions > 0
            ? formatValueShort(b.unicornPeakBillions)
            : `Radar (${b.radarCount})`
          : `${b.count} ${b.count === 1 ? "co." : "cos."}`;

      return {
        bucket: b,
        sy0,
        sy1,
        ty0,
        ty1,
        h,
        ribbonPath,
        pct,
        metricLabel,
      };
    });
  }, [buckets, targetHeights, srcStartY, tgtStartY, GAP, totalMetric, effectiveMode, formatValueShort]);

  const activeHighlightId = hoveredSector || selectedSector;
  const focusedBucket = useMemo(
    () =>
      activeHighlightId
        ? buckets.find((b) => b.sector.id === activeHighlightId) || null
        : buckets[0] || null,
    [activeHighlightId, buckets]
  );

  return (
    <div className="city-narwhal-panel">
      {/* Header */}
      <div className="city-narwhal-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--navy)" aria-hidden="true">
              <path
                d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm5.293 12.707l-4.586 4.586a1 1 0 01-1.414 0l-4.586-4.586a1 1 0 011.414-1.414L11 16.172V7a1 1 0 112 0v9.172l2.879-2.879a1 1 0 011.414 1.414z"
                fillOpacity="0.22"
              />
              <path d="M13 2l2 2-2 2V2z" fill="var(--red)" />
              <circle cx="12" cy="6" r="2" fill="var(--navy)" />
            </svg>
            <span
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: "0.98rem",
                color: "var(--navy)",
              }}
            >
              {cityName} Narwhal Flow
            </span>
          </div>
          <div style={{ fontSize: "0.68rem", color: "var(--text-secondary)", marginTop: 1 }}>
            Specialty sector breakdown &middot; Click a sector to filter map
          </div>
        </div>

        {/* By Value / By Count toggle */}
        <div className="narwhal-mode-toggle" role="group" aria-label="Narwhal flow metric">
          <button
            type="button"
            disabled={totalUnicornPeak === 0}
            onClick={() => setUserMode("value")}
            className={effectiveMode === "value" ? "active" : ""}
            title={totalUnicornPeak === 0 ? "No unicorn valuation in current view" : "Size flows by peak valuation"}
          >
            Value $
          </button>
          <button
            type="button"
            onClick={() => setUserMode("count")}
            className={effectiveMode === "count" ? "active" : ""}
            title="Size flows by number of companies"
          >
            Count #
          </button>
        </div>
      </div>

      {/* Sankey SVG */}
      <div className="city-narwhal-canvas">
        {buckets.length === 0 ? (
          <div style={{ padding: "2rem 1rem", textAlign: "center", fontSize: "0.8rem", color: "var(--slate)" }}>
            No companies in the current filter to chart sector specialties.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: "100%", height: "100%", maxHeight: 360, display: "block" }}
            role="img"
            aria-label={`${cityName} sector specialty Narwhal flow diagram`}
          >
            {/* Source City Anchor Bar */}
            <rect
              x={SRC_X}
              y={srcStartY}
              width={SRC_W}
              height={srcBarH}
              rx={3}
              fill="var(--navy)"
            />
            <text
              x={SRC_X}
              y={srcStartY - 6}
              textAnchor="start"
              style={{
                fontFamily: "'Roboto Mono', monospace",
                fontSize: 9,
                fontWeight: 700,
                fill: "var(--navy)",
                textTransform: "uppercase",
              }}
            >
              {cityName}
            </text>

            {/* Bezier Ribbons + Right Sector Bars */}
            {flowItems.map((item) => {
              const id = item.bucket.sector.id;
              const isSelected = selectedSector === id;
              const isHovered = hoveredSector === id;
              const isDimmed = activeHighlightId !== null && activeHighlightId !== id;

              return (
                <g
                  key={id}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHoveredSector(id)}
                  onMouseLeave={() => setHoveredSector(null)}
                  onClick={() => onSelectSector(isSelected ? null : id)}
                >
                  <path
                    d={item.ribbonPath}
                    fill={item.bucket.sector.color}
                    fillOpacity={isSelected || isHovered ? 0.68 : isDimmed ? 0.1 : 0.28}
                    style={{ transition: "fill-opacity 0.18s ease" }}
                  />
                  <rect
                    x={TGT_X}
                    y={item.ty0}
                    width={TGT_W}
                    height={item.h}
                    rx={2}
                    fill={item.bucket.sector.color}
                    fillOpacity={isDimmed ? 0.35 : 1}
                    stroke={isSelected ? "var(--navy)" : "none"}
                    strokeWidth={isSelected ? 1.5 : 0}
                    style={{ transition: "fill-opacity 0.18s ease" }}
                  />
                  <text
                    x={TGT_X + TGT_W + 8}
                    y={item.ty0 + item.h / 2 - (item.h >= 22 ? 4 : 0)}
                    dominantBaseline="middle"
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 10.5,
                      fontWeight: isSelected || isHovered ? 700 : 600,
                      fill: isDimmed ? "var(--slate-light)" : "var(--navy)",
                      transition: "fill 0.18s ease",
                    }}
                  >
                    {item.bucket.sector.label}
                  </text>
                  {item.h >= 22 ? (
                    <text
                      x={TGT_X + TGT_W + 8}
                      y={item.ty0 + item.h / 2 + 8}
                      dominantBaseline="middle"
                      style={{
                        fontFamily: "'Roboto Mono', monospace",
                        fontSize: 8.8,
                        fill: isDimmed ? "var(--slate-light)" : "var(--slate)",
                      }}
                    >
                      {item.pct}% &middot; {item.metricLabel} ({item.bucket.count})
                    </text>
                  ) : (
                    <text
                      x={W - 6}
                      y={item.ty0 + item.h / 2}
                      textAnchor="end"
                      dominantBaseline="middle"
                      style={{
                        fontFamily: "'Roboto Mono', monospace",
                        fontSize: 8.5,
                        fill: isDimmed ? "var(--slate-light)" : "var(--slate)",
                      }}
                    >
                      {item.metricLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Interactive Sector Summary Footer */}
      {focusedBucket && (
        <div className="city-narwhal-footer">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: focusedBucket.sector.color,
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: "'Roboto Mono', monospace",
                  fontSize: "0.66rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "var(--navy)",
                }}
              >
                {activeHighlightId ? focusedBucket.sector.label : `Top Specialty: ${focusedBucket.sector.label}`}
              </span>
            </div>
            <span
              style={{
                fontFamily: "'Roboto Mono', monospace",
                fontSize: "0.64rem",
                color: "var(--slate)",
                whiteSpace: "nowrap",
              }}
            >
              {focusedBucket.count} {focusedBucket.count === 1 ? "company" : "companies"}
              {focusedBucket.unicornPeakBillions > 0
                ? ` · ${formatValueShort(focusedBucket.unicornPeakBillions)}`
                : ""}
            </span>
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: "0.72rem",
              color: "var(--text-secondary)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {focusedBucket.companies
              .slice(0, 4)
              .map((c) => c.name)
              .join(", ")}
            {focusedBucket.companies.length > 4 ? ` +${focusedBucket.companies.length - 4} more` : ""}
          </div>
        </div>
      )}
    </div>
  );
}
