"use client";

import { useEffect, useRef } from "react";
import type * as LeafletNS from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  TECH_HUB_GEO,
  spreadOverlappingPoints,
  getValuationMarkerSize,
  getCompanyMonogram,
  type LabelDirection,
} from "@/data/techHubsGeo";

export interface HubSummaryMarker {
  cma: string;
  shortLabel: string;
  province: string;
  lat: number;
  lng: number;
  labelDir: LabelDirection;
  lens: string;
  activeCount: number;
  formerCount: number;
  radarCount: number;
  totalCount: number;
  aggregatePeakFormatted: string;
}

export interface CityCompanyMarker {
  key: string;
  kind: "active" | "former" | "radar";
  name: string;
  statusLabel: string;
  hqAddress: string;
  logoUrl: string | null;
  lat: number;
  lng: number;
  industryOrSector: string;
  valuationFormatted: string | null;
  peakBillions: number;
  foundedYear: number | null;
}

interface Props {
  selectedHub: string | null;
  hubMarkers: HubSummaryMarker[];
  cityMarkers: CityCompanyMarker[];
  selectedCompanyKey: string | null;
  onSelectHub: (cma: string) => void;
  onSelectCompany: (key: string) => void;
  filterSignature: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLabelPositionStyle(dir: LabelDirection): string {
  switch (dir) {
    case "top":
      return "bottom: calc(100% + 5px); left: 50%; transform: translateX(-50%);";
    case "bottom":
      return "top: calc(100% + 5px); left: 50%; transform: translateX(-50%);";
    case "left":
      return "right: calc(100% + 6px); top: 50%; transform: translateY(-50%);";
    case "right":
    default:
      return "left: calc(100% + 6px); top: 50%; transform: translateY(-50%);";
  }
}

export default function TechHubsMapCanvas({
  selectedHub,
  hubMarkers,
  cityMarkers,
  selectedCompanyKey,
  onSelectHub,
  onSelectCompany,
  filterSignature,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const layerGroupRef = useRef<LeafletNS.LayerGroup | null>(null);
  const markerInstancesRef = useRef<Map<string, LeafletNS.Marker>>(new Map());
  const lastFitSignatureRef = useRef<string>("");

  const onSelectHubRef = useRef(onSelectHub);
  const onSelectCompanyRef = useRef(onSelectCompany);
  useEffect(() => {
    onSelectHubRef.current = onSelectHub;
    onSelectCompanyRef.current = onSelectCompany;
  }, [onSelectHub, onSelectCompany]);

  const drawMarkers = () => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!L || !map || !group) return;

    group.clearLayers();
    markerInstancesRef.current.clear();

    if (!selectedHub) {
      // ── Canada Overview Mode ─────────────────────────────────────
      const boundsCoords: [number, number][] = [];

      hubMarkers.forEach((hub) => {
        boundsCoords.push([hub.lat, hub.lng]);
        const size = Math.round(Math.min(38, Math.max(22, 18 + Math.sqrt(hub.totalCount) * 2.8)));
        const isRadarOnly = hub.activeCount === 0 && hub.formerCount === 0 && hub.radarCount > 0;
        const labelStyle = getLabelPositionStyle(hub.labelDir);

        const icon = L.divIcon({
          className: "hub-marker-wrapper",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          html: `
            <div class="hub-marker-root" style="width:${size}px;height:${size}px;">
              <div class="hub-marker-dot ${isRadarOnly ? "hub-marker-radar-only" : ""}" style="width:${size}px;height:${size}px;">
                <span>${hub.totalCount}</span>
              </div>
              <div class="hub-marker-label" style="${labelStyle}">
                ${escapeHtml(hub.shortLabel)}
              </div>
            </div>
          `,
        });

        const marker = L.marker([hub.lat, hub.lng], {
          icon,
          zIndexOffset: hub.totalCount * 5,
        });

        const tooltipHtml = `
          <div class="hub-tooltip-card">
            <div class="hub-tooltip-title">${escapeHtml(hub.cma)}</div>
            <div class="hub-tooltip-lens">${escapeHtml(hub.lens)}</div>
            <div class="hub-tooltip-grid">
              <div><span>Active</span><strong>${hub.activeCount}</strong></div>
              <div><span>Former</span><strong>${hub.formerCount}</strong></div>
              <div><span>Radar</span><strong>${hub.radarCount}</strong></div>
            </div>
            <div class="hub-tooltip-peak">Aggregate Peak: <strong>${escapeHtml(hub.aggregatePeakFormatted)}</strong></div>
            <div class="hub-tooltip-cta">Click to explore city map &rarr;</div>
          </div>
        `;

        marker.bindTooltip(tooltipHtml, {
          direction: "top",
          offset: [0, -size / 2 - 4],
          opacity: 1,
          className: "unicorn-leaflet-tooltip",
        });

        marker.on("click", () => {
          onSelectHubRef.current(hub.cma);
        });

        marker.addTo(group);
      });

      const sig = "CANADA_OVERVIEW";
      if (lastFitSignatureRef.current !== sig && boundsCoords.length > 0) {
        lastFitSignatureRef.current = sig;
        map.invalidateSize();
        map.fitBounds(boundsCoords, { padding: [46, 46], maxZoom: 5, animate: true });
      }
      return;
    }

    // ── City Hub Drill-Down Mode (Proportional Logo Medallions) ───
    const spread = spreadOverlappingPoints(cityMarkers);
    const boundsCoords: [number, number][] = [];

    spread.forEach((item) => {
      boundsCoords.push([item.displayLat, item.displayLng]);
      const isSelected = item.key === selectedCompanyKey;
      const baseSize = getValuationMarkerSize(item.kind, item.peakBillions);
      const size = isSelected ? baseSize + 6 : baseSize;
      const monogram = escapeHtml(getCompanyMonogram(item.name));

      const kindClass =
        item.kind === "active"
          ? "company-medallion-active"
          : item.kind === "former"
            ? "company-medallion-former"
            : "company-medallion-radar";

      const innerContent = item.logoUrl
        ? `<img src="${escapeHtml(item.logoUrl)}" alt="" class="company-medallion-img" loading="lazy" />`
        : `<span class="company-medallion-monogram" style="font-size:${Math.max(8, Math.round(size * 0.3))}px;">${monogram}</span>`;

      const icon = L.divIcon({
        className: "company-marker-wrapper",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: `<div class="company-medallion ${kindClass} ${isSelected ? "company-medallion-selected" : ""}" style="width:${size}px;height:${size}px;">${innerContent}</div>`,
      });

      // Inverse z-index layering so smaller medallions sit cleanly above giant anchors
      const zOffset = isSelected ? 2000 : Math.max(50, 650 - baseSize * 8);

      const marker = L.marker([item.displayLat, item.displayLng], {
        icon,
        zIndexOffset: zOffset,
      });

      const badgeClass =
        item.kind === "radar"
          ? "popup-badge-radar"
          : item.kind === "former"
            ? "popup-badge-former"
            : "popup-badge-active";

      const popupLogoHtml = item.logoUrl
        ? `<div class="popup-logo-box"><img src="${escapeHtml(item.logoUrl)}" alt="" /></div>`
        : `<div class="popup-logo-box popup-logo-monogram">${monogram}</div>`;

      const popupHtml = `
        <div class="company-popup-card">
          <div class="company-popup-header">
            <div class="company-popup-title-row">
              ${popupLogoHtml}
              <div>
                <div class="company-popup-name">${escapeHtml(item.name)}</div>
                <span class="company-popup-badge ${badgeClass}">${escapeHtml(item.statusLabel)}</span>
              </div>
            </div>
          </div>
          <div class="company-popup-meta">
            ${item.valuationFormatted ? `<span>Peak: <strong>${escapeHtml(item.valuationFormatted)}</strong></span>` : `<span>On the Cusp <strong>($400M–$1B)</strong></span>`}
            <span>${escapeHtml(item.industryOrSector)}</span>
          </div>
          <div class="company-popup-address">
            <strong>HQ:</strong> ${escapeHtml(item.hqAddress)}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 295,
        className: "unicorn-leaflet-popup",
      });

      const tooltipLabel = item.valuationFormatted
        ? `${escapeHtml(item.name)} &middot; ${escapeHtml(item.valuationFormatted)}`
        : `${escapeHtml(item.name)} &middot; Radar`;

      marker.bindTooltip(tooltipLabel, {
        direction: "top",
        offset: [0, -size / 2 - 4],
        className: "company-mini-tooltip",
      });

      marker.on("click", () => {
        onSelectCompanyRef.current(item.key);
      });

      marker.addTo(group);
      markerInstancesRef.current.set(item.key, marker);
    });

    const fitKey = `${selectedHub}::${filterSignature}`;
    if (lastFitSignatureRef.current !== fitKey) {
      lastFitSignatureRef.current = fitKey;
      setTimeout(() => {
        if (!mapRef.current) return;
        mapRef.current.invalidateSize();
        if (boundsCoords.length > 0) {
          mapRef.current.fitBounds(boundsCoords, { padding: [54, 54], maxZoom: 13, animate: true });
        } else {
          const hubCfg = TECH_HUB_GEO[selectedHub];
          if (hubCfg) {
            mapRef.current.setView([hubCfg.lat, hubCfg.lng], hubCfg.defaultZoom, { animate: true });
          }
        }
      }, 60);
    }
  };

  // Initialize Leaflet map once on mount (StrictMode safe)
  useEffect(() => {
    let isCancelled = false;

    async function initMap() {
      const container = containerRef.current;
      if (!container) return;

      const L = (await import("leaflet")).default;
      if (isCancelled || !containerRef.current) return;

      const el = containerRef.current as HTMLDivElement & { _leaflet_id?: number };
      if (el._leaflet_id) {
        delete el._leaflet_id;
      }

      const map = L.map(containerRef.current, {
        center: [49.5, -94.0],
        zoom: 4,
        minZoom: 3,
        maxZoom: 18,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);

      leafletRef.current = L;
      mapRef.current = map;
      layerGroupRef.current = group;

      drawMarkers();
    }

    initMap();

    return () => {
      isCancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layerGroupRef.current = null;
      markerInstancesRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render markers whenever hub, filtered markers, or selected company changes
  useEffect(() => {
    drawMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHub, hubMarkers, cityMarkers, selectedCompanyKey, filterSignature]);

  // Pan & open popup when a company is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHub || !selectedCompanyKey) return;
    const marker = markerInstancesRef.current.get(selectedCompanyKey);
    if (!marker) return;

    const latLng = marker.getLatLng();
    const targetZoom = Math.max(map.getZoom(), 13);
    map.flyTo(latLng, targetZoom, { duration: 0.45 });
    marker.openPopup();
  }, [selectedCompanyKey, selectedHub]);

  return (
    <div
      ref={containerRef}
      className="tech-hub-leaflet-canvas"
      aria-label={selectedHub ? `City map of ${selectedHub} tech companies` : "Map of Canadian tech hubs"}
    />
  );
}
