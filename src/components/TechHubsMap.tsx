"use client";

import { useState, useMemo, useCallback } from "react";
import { useCurrency } from "./CurrencyContext";
import TechHubsMapCanvas, {
  type HubSummaryMarker,
  type CityCompanyMarker,
} from "./TechHubsMapCanvas";
import CityNarwhalFlow from "./charts/CityNarwhalFlow";
import {
  TECH_HUB_GEO,
  normalizeCma,
  isFormerUnicorn,
  getCompanyMonogram,
} from "@/data/techHubsGeo";
import {
  SPECIALTY_SECTORS,
  normalizeSpecialtySector,
} from "@/data/sectorTaxonomy";
import {
  type UnicornRow,
  type CuspRow,
  type CmaMetadataRow,
} from "@/types";

type StatusTab = "active" | "former" | "all";

interface Props {
  unicorns: UnicornRow[];
  onCusp: CuspRow[];
  cmaMetadata: CmaMetadataRow[];
  selectedHub: string | null;
  onSelectHub: (hub: string | null) => void;
}

interface DetailedCompany {
  key: string;
  kind: "active" | "former" | "radar";
  name: string;
  statusLabel: string;
  hqAddress: string;
  logoUrl: string | null;
  lat: number;
  lng: number;
  industryOrSector: string;
  peakBillions: number;
  valuationFormatted: string | null;
  foundedYear: number | null;
  founders: string | null;
  ageBasis: string | null;
}

function CompanyLogoBadge({
  name,
  logoUrl,
  kind,
  size,
}: {
  name: string;
  logoUrl: string | null;
  kind: "active" | "former" | "radar";
  size: number;
}) {
  const [failed, setFailed] = useState(false);
  const borderColor =
    kind === "active"
      ? "var(--navy)"
      : kind === "former"
        ? "var(--red)"
        : "var(--gold)";

  return (
    <div
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: size >= 40 ? 8 : 6,
        border: `1.5px solid ${borderColor}`,
        background: "var(--white)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: Math.max(3, Math.round(size * 0.12)),
        boxShadow: "0 1px 3px rgba(0, 32, 78, 0.08)",
      }}
    >
      {logoUrl && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt={`${name} logo`}
          onError={() => setFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      ) : (
        <span
          style={{
            fontFamily: "'Roboto Mono', monospace",
            fontWeight: 700,
            fontSize: Math.max(9, Math.round(size * 0.3)),
            color: kind === "former" ? "var(--red)" : "var(--navy)",
            lineHeight: 1,
          }}
        >
          {getCompanyMonogram(name)}
        </span>
      )}
    </div>
  );
}

export default function TechHubsMap({
  unicorns,
  onCusp,
  cmaMetadata,
  selectedHub,
  onSelectHub,
}: Props) {
  const { formatValue, formatValueShort } = useCurrency();
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const [showRadar, setShowRadar] = useState<boolean>(true);
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [selectedCompanyKey, setSelectedCompanyKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const metadataMap = useMemo(() => {
    const map: Record<string, CmaMetadataRow> = {};
    cmaMetadata.forEach((m) => {
      map[normalizeCma(m.cma)] = m;
    });
    return map;
  }, [cmaMetadata]);

  // Build summaries for all 14 Canadian Tech Hubs
  const hubSummaries = useMemo(() => {
    const hubs: Record<
      string,
      {
        active: UnicornRow[];
        former: UnicornRow[];
        radar: CuspRow[];
        aggregatePeak: number;
      }
    > = {};

    Object.keys(TECH_HUB_GEO).forEach((cma) => {
      hubs[cma] = { active: [], former: [], radar: [], aggregatePeak: 0 };
    });

    unicorns.forEach((u) => {
      const cma = normalizeCma(u.hqCma);
      if (!hubs[cma]) return;
      if (isFormerUnicorn(u.companyStatus)) {
        hubs[cma].former.push(u);
      } else {
        hubs[cma].active.push(u);
      }
      hubs[cma].aggregatePeak += parseFloat(u.peakValuationCad2025 || "0") * 1_000_000_000;
    });

    onCusp.forEach((c) => {
      const cma = normalizeCma(c.hqCma);
      if (!hubs[cma]) return;
      hubs[cma].radar.push(c);
    });

    return Object.entries(TECH_HUB_GEO)
      .map(([cma, geo]) => {
        const bucket = hubs[cma];
        const meta = metadataMap[cma];
        const totalCount = bucket.active.length + bucket.former.length + bucket.radar.length;
        return {
          cma,
          shortLabel: geo.shortLabel,
          province: geo.province,
          lat: geo.lat,
          lng: geo.lng,
          labelDir: geo.labelDir,
          lens: meta?.lens || geo.fallbackLens,
          description: meta?.description || geo.fallbackDescription,
          activeCount: bucket.active.length,
          formerCount: bucket.former.length,
          radarCount: bucket.radar.length,
          totalCount,
          aggregatePeak: bucket.aggregatePeak,
          aggregatePeakFormatted: bucket.aggregatePeak > 0 ? formatValue(bucket.aggregatePeak) : "Radar Hub",
          active: bucket.active,
          former: bucket.former,
          radar: bucket.radar,
        };
      })
      .filter((h) => h.totalCount > 0)
      .sort((a, b) => b.totalCount - a.totalCount || b.aggregatePeak - a.aggregatePeak);
  }, [unicorns, onCusp, metadataMap, formatValue]);

  const hubMarkers: HubSummaryMarker[] = useMemo(
    () =>
      hubSummaries.map((h) => ({
        cma: h.cma,
        shortLabel: h.shortLabel,
        province: h.province,
        lat: h.lat,
        lng: h.lng,
        labelDir: h.labelDir,
        lens: h.lens,
        activeCount: h.activeCount,
        formerCount: h.formerCount,
        radarCount: h.radarCount,
        totalCount: h.totalCount,
        aggregatePeakFormatted: h.aggregatePeakFormatted,
      })),
    [hubSummaries]
  );

  const currentHub = useMemo(
    () => (selectedHub ? hubSummaries.find((h) => h.cma === selectedHub) || null : null),
    [selectedHub, hubSummaries]
  );

  const handleEnterHub = useCallback(
    (cma: string | null) => {
      onSelectHub(cma);
      setSelectedCompanyKey(null);
      setSelectedSector(null);
      setSearchQuery("");
      setStatusTab("all");
    },
    [onSelectHub]
  );

  // Build companies for the currently selected city hub (filtered by statusTab + showRadar)
  const hubFilteredCompanies: DetailedCompany[] = useMemo(() => {
    if (!currentHub) return [];

    const geo = TECH_HUB_GEO[currentHub.cma];
    const items: DetailedCompany[] = [];

    const unicornSource =
      statusTab === "active"
        ? currentHub.active
        : statusTab === "former"
          ? currentHub.former
          : [...currentHub.active, ...currentHub.former].sort(
              (a, b) =>
                parseFloat(b.peakValuationCad2025 || "0") -
                parseFloat(a.peakValuationCad2025 || "0")
            );

    unicornSource.forEach((u) => {
      const former = isFormerUnicorn(u.companyStatus);
      const peakBillions = parseFloat(u.peakValuationCad2025 || "0");
      items.push({
        key: `unicorn-${u.id}`,
        kind: former ? "former" : "active",
        name: u.companyName,
        statusLabel: u.companyStatus || (former ? "Former" : "Active"),
        hqAddress: u.hqAddress || `${currentHub.cma}, Canada`,
        logoUrl: u.logoUrl || null,
        lat: u.hqLat ?? geo.lat,
        lng: u.hqLng ?? geo.lng,
        industryOrSector: u.industry || "Technology",
        peakBillions,
        valuationFormatted: formatValueShort(peakBillions),
        foundedYear: u.foundedYear,
        founders: u.founders,
        ageBasis: u.ageBasis,
      });
    });

    if (showRadar) {
      const sortedRadar = [...currentHub.radar].sort((a, b) =>
        a.companyName.localeCompare(b.companyName)
      );
      sortedRadar.forEach((c) => {
        items.push({
          key: `radar-${c.id}`,
          kind: "radar",
          name: c.companyName,
          statusLabel: "On the Radar",
          hqAddress: c.hqAddress || `${currentHub.cma}, Canada`,
          logoUrl: c.logoUrl || null,
          lat: c.hqLat ?? geo.lat,
          lng: c.hqLng ?? geo.lng,
          industryOrSector: c.sectorFocus || "Emerging Tech",
          peakBillions: 0,
          valuationFormatted: null,
          foundedYear: null,
          founders: null,
          ageBasis: null,
        });
      });
    }

    return items;
  }, [currentHub, statusTab, showRadar, formatValueShort]);

  // Further filter by clicked Narwhal Flow sector and search query
  const visibleCompanies: DetailedCompany[] = useMemo(() => {
    let items = hubFilteredCompanies;
    if (selectedSector) {
      items = items.filter(
        (item) => normalizeSpecialtySector(item.industryOrSector).id === selectedSector
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.hqAddress.toLowerCase().includes(q) ||
          item.industryOrSector.toLowerCase().includes(q)
      );
    }
    return items;
  }, [hubFilteredCompanies, selectedSector, searchQuery]);

  const cityMarkers: CityCompanyMarker[] = useMemo(
    () =>
      visibleCompanies.map((c) => ({
        key: c.key,
        kind: c.kind,
        name: c.name,
        statusLabel: c.statusLabel,
        hqAddress: c.hqAddress,
        logoUrl: c.logoUrl,
        lat: c.lat,
        lng: c.lng,
        industryOrSector: c.industryOrSector,
        valuationFormatted: c.valuationFormatted,
        peakBillions: c.peakBillions,
        foundedYear: c.foundedYear,
      })),
    [visibleCompanies]
  );

  const selectedCompany = useMemo(
    () =>
      selectedCompanyKey
        ? visibleCompanies.find((c) => c.key === selectedCompanyKey) || null
        : null,
    [selectedCompanyKey, visibleCompanies]
  );

  const filterSignature = `${statusTab}-${showRadar ? "radarOn" : "radarOff"}-${selectedSector || "allSec"}-${searchQuery.trim() ? "q" : "all"}`;

  return (
    <section id="tech-hubs-atlas" className="section" style={{ paddingBottom: "1rem" }}>
      <div className="section-header">
        <h2>Interactive Canadian Tech Hubs Map</h2>
        <div className="divider" />
        <p>
          Click any Canadian tech hub on the map to explore a street-level view of active unicorns,
          acquired or defunct historical titans, and Radar companies on the cusp — plotted by headquarters address.
        </p>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {/* ── City Drill-Down Top Bar & Controls ──────────────────────── */}
        {currentHub ? (
          <div style={{ borderBottom: "1px solid var(--border-light)", background: "var(--cream-light)" }}>
            {/* Row 1: Back button, City Title, Switcher, Peak KPI */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "1rem",
                padding: "1.1rem 1.5rem",
                borderBottom: "1px solid var(--border-light)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => handleEnterHub(null)}
                  className="hub-back-btn"
                >
                  &larr; All Canada Tech Hubs
                </button>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                    <h3 style={{ margin: 0, fontSize: "1.35rem", color: "var(--navy)" }}>
                      {currentHub.cma}
                    </h3>
                    <span
                      style={{
                        fontFamily: "'Roboto Mono', monospace",
                        fontSize: "0.62rem",
                        fontWeight: 600,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "var(--red)",
                        background: "rgba(196, 30, 58, 0.08)",
                        padding: "0.2rem 0.55rem",
                        borderRadius: 4,
                      }}
                    >
                      {currentHub.lens}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginTop: 2 }}>
                    {currentHub.description}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <div style={{ textAlign: "right" }}>
                  <div className="data-label" style={{ fontSize: "0.58rem" }}>Aggregate Peak</div>
                  <div className="data-value" style={{ fontSize: "0.95rem" }}>
                    {currentHub.aggregatePeakFormatted}
                  </div>
                </div>
                <select
                  aria-label="Switch Canadian tech hub"
                  value={currentHub.cma}
                  onChange={(e) => handleEnterHub(e.target.value)}
                  style={{
                    fontFamily: "'Roboto Mono', monospace",
                    fontSize: "0.72rem",
                    padding: "0.45rem 0.75rem",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    background: "var(--white)",
                    color: "var(--navy)",
                    cursor: "pointer",
                  }}
                >
                  {hubSummaries.map((h) => (
                    <option key={h.cma} value={h.cma}>
                      {h.cma} ({h.totalCount})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Active vs Former Tabs + Radar Clickable Filter */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "0.85rem",
                padding: "0.85rem 1.5rem",
                background: "var(--white)",
              }}
            >
              {/* Status Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Filter unicorns by active or former status"
                style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}
              >
                {(
                  [
                    {
                      key: "all" as StatusTab,
                      label: "All Unicorns",
                      count: currentHub.activeCount + currentHub.formerCount,
                    },
                    {
                      key: "active" as StatusTab,
                      label: "Active Unicorns",
                      count: currentHub.activeCount,
                    },
                    {
                      key: "former" as StatusTab,
                      label: "Former (Acquired / Defunct)",
                      count: currentHub.formerCount,
                    },
                  ]
                ).map((tab) => {
                  const isSelected = statusTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      role="tab"
                      aria-selected={isSelected}
                      type="button"
                      onClick={() => {
                        setStatusTab(tab.key);
                        setSelectedSector(null);
                        setSelectedCompanyKey(null);
                      }}
                      className={`hub-status-tab ${isSelected ? "active" : ""}`}
                    >
                      <span>{tab.label}</span>
                      <span className="hub-tab-count">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clickable Radar Filter Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={showRadar}
                onClick={() => {
                  setShowRadar((prev) => !prev);
                  setSelectedSector(null);
                  setSelectedCompanyKey(null);
                }}
                className={`radar-toggle-btn ${showRadar ? "on" : "off"}`}
              >
                <span className="radar-toggle-dot" />
                <span>On the Radar ({currentHub.radarCount})</span>
                <span className="radar-toggle-state">{showRadar ? "ON" : "OFF"}</span>
              </button>
            </div>
          </div>
        ) : (
          /* ── Canada Overview Header Strip ──────────────────────────── */
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              padding: "0.95rem 1.5rem",
              borderBottom: "1px solid var(--border-light)",
              background: "var(--cream-light)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: "var(--red)",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontFamily: "'Roboto Mono', monospace",
                  fontSize: "0.72rem",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "var(--navy)",
                }}
              >
                Canada National View &middot; {hubSummaries.length} Tech Hubs
              </span>
            </div>
            <div
              style={{
                fontFamily: "'Roboto Mono', monospace",
                fontSize: "0.66rem",
                color: "var(--slate)",
              }}
            >
              Click any hub marker or city pill below to drill into its city map
            </div>
          </div>
        )}

        {/* ── Main Map + Optional City Sidebar Split ──────────────────── */}
        <div className={currentHub ? "tech-hub-split" : ""}>
          {/* Map Container */}
          <div className="tech-hub-map-wrap">
            <TechHubsMapCanvas
              selectedHub={selectedHub}
              hubMarkers={hubMarkers}
              cityMarkers={cityMarkers}
              selectedCompanyKey={selectedCompanyKey}
              onSelectHub={(cma) => handleEnterHub(cma)}
              onSelectCompany={(key) => setSelectedCompanyKey(key)}
              filterSignature={filterSignature}
            />

            {/* Floating Legend */}
            <div className="tech-hub-legend">
              {currentHub ? (
                <>
                  <div className="legend-item">
                    <span className="legend-swatch swatch-active" />
                    <span>Active Unicorn</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-swatch swatch-former" />
                    <span>Former / Exited</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-swatch swatch-radar" />
                    <span>Radar ($400M–$1B)</span>
                  </div>
                  <div className="legend-item legend-size-cue">
                    <span className="legend-size-dots" aria-hidden="true">
                      <i style={{ width: 6, height: 6 }} />
                      <i style={{ width: 9, height: 9 }} />
                      <i style={{ width: 12, height: 12 }} />
                    </span>
                    <span>Size &prop; Valuation</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="legend-item">
                    <span className="legend-swatch swatch-active" />
                    <span>Unicorn Tech Hub</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-swatch swatch-radar-hub" />
                    <span>Emerging Radar Hub</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Pane: City Narwhal Sector Flow (City View only) */}
          {currentHub && (
            <CityNarwhalFlow
              cityName={currentHub.shortLabel}
              companies={hubFilteredCompanies}
              selectedSector={selectedSector}
              onSelectSector={(sectorId) => {
                setSelectedSector(sectorId);
                setSelectedCompanyKey(null);
              }}
            />
          )}
        </div>

        {/* ── City View: Selected Company Inspector + Searchable Directory ── */}
        {currentHub && (
          <div className="city-directory-section">
            {/* Pinned Selected Company Inspector Banner */}
            {selectedCompany && (
              <div className="company-inspector-banner">
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem", flex: 1, minWidth: 240 }}>
                  <CompanyLogoBadge
                    name={selectedCompany.name}
                    logoUrl={selectedCompany.logoUrl}
                    kind={selectedCompany.kind}
                    size={48}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--navy)", fontFamily: "'Playfair Display', serif" }}>
                        {selectedCompany.name}
                      </span>
                      <span
                        className={`badge ${
                          selectedCompany.kind === "radar"
                            ? "badge-radar"
                            : selectedCompany.kind === "former"
                              ? "badge-acquired"
                              : "badge-public"
                        }`}
                      >
                        {selectedCompany.statusLabel}
                      </span>
                      <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: "0.64rem", color: "var(--slate)" }}>
                        {selectedCompany.industryOrSector}
                      </span>
                    </div>
                    <div style={{ marginTop: 4, fontSize: "0.78rem", color: "var(--navy)" }}>
                      <strong style={{ color: "var(--slate)", fontWeight: 600 }}>HQ:</strong> {selectedCompany.hqAddress}
                    </div>
                    {selectedCompany.founders && selectedCompany.founders !== "N/A" && selectedCompany.founders !== "n/a" && (
                      <div style={{ marginTop: 2, fontSize: "0.72rem", color: "var(--slate)" }}>
                        <strong style={{ color: "var(--navy)" }}>Founders:</strong> {selectedCompany.founders}
                      </div>
                    )}
                    {selectedCompany.ageBasis && selectedCompany.kind === "former" && (
                      <div style={{ marginTop: 4, fontSize: "0.7rem", color: "var(--red-dark)" }}>
                        {selectedCompany.ageBasis}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexShrink: 0 }}>
                  <div style={{ textAlign: "right" }}>
                    <div className="data-label" style={{ fontSize: "0.55rem" }}>
                      {selectedCompany.kind === "radar" ? "Valuation Tier" : "Adj. Peak Value"}
                    </div>
                    <div className="data-value" style={{ fontSize: "0.95rem" }}>
                      {selectedCompany.valuationFormatted || "$400M–$1B CAD"}
                    </div>
                  </div>
                  {selectedCompany.foundedYear && (
                    <div style={{ textAlign: "right" }}>
                      <div className="data-label" style={{ fontSize: "0.55rem" }}>Founded</div>
                      <div className="data-value" style={{ fontSize: "0.95rem" }}>
                        {selectedCompany.foundedYear}
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedCompanyKey(null)}
                    aria-label="Close company details"
                    style={{
                      background: "var(--cream-light)",
                      border: "1px solid var(--border)",
                      borderRadius: 4,
                      cursor: "pointer",
                      fontSize: "1rem",
                      lineHeight: 1,
                      color: "var(--navy)",
                      padding: "0.3rem 0.5rem",
                    }}
                  >
                    &times;
                  </button>
                </div>
              </div>
            )}

            {/* Directory Search & Active Sector Filter Bar */}
            <div className="city-directory-toolbar">
              <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap", flex: 1 }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Filter ${currentHub.shortLabel} companies or street...`}
                  aria-label="Filter companies in hub"
                  style={{
                    width: "100%",
                    maxWidth: 320,
                    fontSize: "0.78rem",
                    padding: "0.45rem 0.7rem",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    background: "var(--white)",
                    color: "var(--text)",
                    outline: "none",
                  }}
                />
                {selectedSector && SPECIALTY_SECTORS[selectedSector] && (
                  <button
                    type="button"
                    onClick={() => setSelectedSector(null)}
                    className="sector-filter-chip"
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 2,
                        background: SPECIALTY_SECTORS[selectedSector].color,
                        display: "inline-block",
                      }}
                    />
                    <span>Sector: {SPECIALTY_SECTORS[selectedSector].label}</span>
                    <span style={{ fontWeight: 700, marginLeft: 2 }}>&times;</span>
                  </button>
                )}
              </div>

              <div className="data-label" style={{ fontSize: "0.62rem" }}>
                Showing {visibleCompanies.length} of {currentHub.totalCount} in hub &middot; Click any company to locate
              </div>
            </div>

            {/* Responsive Multi-Column Company Grid */}
            <div className="city-directory-scroll">
              {visibleCompanies.length === 0 ? (
                <div style={{ padding: "1.5rem 1rem", textAlign: "center", color: "var(--slate)", fontSize: "0.82rem" }}>
                  <div style={{ marginBottom: "0.75rem" }}>
                    No companies match the current filter in {currentHub.cma}.
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap" }}>
                    {selectedSector && (
                      <button
                        type="button"
                        onClick={() => setSelectedSector(null)}
                        className="hub-back-btn"
                      >
                        Clear Sector Filter
                      </button>
                    )}
                    {statusTab === "active" && currentHub.formerCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setStatusTab("former")}
                        className="hub-back-btn"
                      >
                        View {currentHub.formerCount} Former
                      </button>
                    )}
                    {!showRadar && currentHub.radarCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowRadar(true)}
                        className="hub-back-btn"
                      >
                        Turn On Radar ({currentHub.radarCount})
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="city-directory-grid">
                  {visibleCompanies.map((c) => {
                    const isSelected = c.key === selectedCompanyKey;
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => setSelectedCompanyKey(c.key)}
                        className={`city-directory-card ${isSelected ? "selected" : ""}`}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", minWidth: 0 }}>
                          <CompanyLogoBadge
                            name={c.name}
                            logoUrl={c.logoUrl}
                            kind={c.kind}
                            size={28}
                          />
                          <div style={{ minWidth: 0, textAlign: "left" }}>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: "0.82rem",
                                color: "var(--navy)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {c.name}
                            </div>
                            <div
                              style={{
                                fontSize: "0.68rem",
                                color: "var(--text-secondary)",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {c.hqAddress}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div
                            style={{
                              fontFamily: "'Roboto Mono', monospace",
                              fontSize: "0.72rem",
                              fontWeight: 600,
                              color: c.kind === "radar" ? "#926B12" : "var(--navy)",
                            }}
                          >
                            {c.valuationFormatted || "Radar"}
                          </div>
                          <div
                            style={{
                              fontFamily: "'Roboto Mono', monospace",
                              fontSize: "0.56rem",
                              textTransform: "uppercase",
                              color: c.kind === "former" ? "var(--red)" : "var(--slate-light)",
                            }}
                          >
                            {c.kind === "radar" ? c.industryOrSector.split(" ")[0] : c.statusLabel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Canada View Quick-Jump Hub Pills ────────────────────────── */}
        {!currentHub && (
          <div
            style={{
              padding: "1.15rem 1.5rem",
              borderTop: "1px solid var(--border-light)",
              background: "var(--cream-light)",
            }}
          >
            <div className="data-label" style={{ fontSize: "0.6rem", marginBottom: "0.65rem" }}>
              Select a Canadian Tech Hub ({hubSummaries.length})
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {hubSummaries.map((h) => (
                <button
                  key={h.cma}
                  type="button"
                  onClick={() => handleEnterHub(h.cma)}
                  className="hub-quick-pill"
                >
                  <span style={{ fontWeight: 600, color: "var(--navy)" }}>{h.shortLabel}</span>
                  <span
                    style={{
                      fontFamily: "'Roboto Mono', monospace",
                      fontSize: "0.65rem",
                      color: "var(--slate)",
                    }}
                  >
                    {h.activeCount + h.formerCount > 0 ? `${h.activeCount + h.formerCount}U` : ""}
                    {h.activeCount + h.formerCount > 0 && h.radarCount > 0 ? " · " : ""}
                    {h.radarCount > 0 ? `${h.radarCount}R` : ""}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
