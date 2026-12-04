export type LabelDirection = "top" | "bottom" | "left" | "right";

export interface TechHubGeoConfig {
  cma: string;
  shortLabel: string;
  province: string;
  lat: number;
  lng: number;
  defaultZoom: number;
  fallbackLens: string;
  fallbackDescription: string;
  labelDir: LabelDirection;
}

export const TECH_HUB_GEO: Record<string, TechHubGeoConfig> = {
  "Toronto": {
    cma: "Toronto",
    shortLabel: "Toronto",
    province: "ON",
    lat: 43.6532,
    lng: -79.3832,
    defaultZoom: 11,
    fallbackLens: "Modern Growth Engine",
    fallbackDescription: "Dominates 2020s volume across AI, fintech, SaaS, and enterprise platforms.",
    labelDir: "right",
  },
  "Ottawa-Gatineau": {
    cma: "Ottawa-Gatineau",
    shortLabel: "Ottawa",
    province: "ON / QC",
    lat: 45.4215,
    lng: -75.6972,
    defaultZoom: 11,
    fallbackLens: "Deep-Tech Quiet Compounder",
    fallbackDescription: "Historical titan generating nearly 70% of all-time value — quietly compounding from Kanata's silicon roots into semiconductors, defence, cybersecurity, and SaaS.",
    labelDir: "top",
  },
  "Vancouver": {
    cma: "Vancouver",
    shortLabel: "Vancouver",
    province: "BC",
    lat: 49.2827,
    lng: -123.1207,
    defaultZoom: 11,
    fallbackLens: "Diverse Deep-Tech",
    fallbackDescription: "Strongest biotech, cleantech, quantum, and consumer SaaS mix on the Pacific coast.",
    labelDir: "top",
  },
  "Montréal": {
    cma: "Montréal",
    shortLabel: "Montréal",
    province: "QC",
    lat: 45.5017,
    lng: -73.5673,
    defaultZoom: 12,
    fallbackLens: "High-Value Scale",
    fallbackDescription: "Fewer companies, but large average scale across AI, fintech, and industrial tech.",
    labelDir: "top",
  },
  "Waterloo-Kitchener-C": {
    cma: "Waterloo-Kitchener-C",
    shortLabel: "Waterloo",
    province: "ON",
    lat: 43.4643,
    lng: -80.5204,
    defaultZoom: 12,
    fallbackLens: "Durable Platform Hub",
    fallbackDescription: "Built around lasting hardware, cybersecurity, and enterprise software anchors.",
    labelDir: "left",
  },
  "Québec City": {
    cma: "Québec City",
    shortLabel: "Québec City",
    province: "QC",
    lat: 46.8139,
    lng: -71.2080,
    defaultZoom: 12,
    fallbackLens: "AI & Auto Hub",
    fallbackDescription: "Led by Coveo, EXFO, Eddyfi Technologies, and LeddarTech.",
    labelDir: "right",
  },
  "Calgary": {
    cma: "Calgary",
    shortLabel: "Calgary",
    province: "AB",
    lat: 51.0447,
    lng: -114.0719,
    defaultZoom: 11,
    fallbackLens: "Energy-Tech Hub",
    fallbackDescription: "Scaling Benevity, Neo Financial, CoolIT Systems, and next-gen energy tech.",
    labelDir: "bottom",
  },
  "St. John's": {
    cma: "St. John's",
    shortLabel: "St. John's",
    province: "NL",
    lat: 47.5615,
    lng: -52.7126,
    defaultZoom: 12,
    fallbackLens: "Fintech Outpost",
    fallbackDescription: "Home to Verafin and a fast-rising wave of engineering and legal AI startups.",
    labelDir: "top",
  },
  "Edmonton": {
    cma: "Edmonton",
    shortLabel: "Edmonton",
    province: "AB",
    lat: 53.5461,
    lng: -113.4938,
    defaultZoom: 12,
    fallbackLens: "New Node Hub",
    fallbackDescription: "Crossed unicorn status with Jobber alongside world-class AI research roots.",
    labelDir: "top",
  },
  "Hamilton": {
    cma: "Hamilton",
    shortLabel: "Hamilton",
    province: "ON",
    lat: 43.2557,
    lng: -79.8711,
    defaultZoom: 11,
    fallbackLens: "Edtech Expansion",
    fallbackDescription: "Regional home to Prodigy Education across the Burlington-Hamilton corridor.",
    labelDir: "bottom",
  },
  "Winnipeg": {
    cma: "Winnipeg",
    shortLabel: "Winnipeg",
    province: "MB",
    lat: 49.8951,
    lng: -97.1384,
    defaultZoom: 12,
    fallbackLens: "Prairie AgTech",
    fallbackDescription: "Home to Farmers Edge and Prairie digital agriculture pioneers.",
    labelDir: "top",
  },
  "Sherbrooke": {
    cma: "Sherbrooke",
    shortLabel: "Sherbrooke",
    province: "QC",
    lat: 45.4042,
    lng: -71.8929,
    defaultZoom: 12,
    fallbackLens: "Quantum Valley",
    fallbackDescription: "Global leader in quantum computing anchored by Nord Quantique and Distriq.",
    labelDir: "bottom",
  },
  "Victoria": {
    cma: "Victoria",
    shortLabel: "Victoria",
    province: "BC",
    lat: 48.4284,
    lng: -123.3656,
    defaultZoom: 12,
    fallbackLens: "Island SaaS",
    fallbackDescription: "Growing hub for specialized software and trust-tech leaders like Certn.",
    labelDir: "bottom",
  },
  "Saskatoon": {
    cma: "Saskatoon",
    shortLabel: "Saskatoon",
    province: "SK",
    lat: 52.1332,
    lng: -106.6700,
    defaultZoom: 12,
    fallbackLens: "Prairie SaaS",
    fallbackDescription: "Emerging Prairie SaaS hub anchored by Vendasta.",
    labelDir: "top",
  },
};

export function normalizeCma(cma: string | null | undefined): string {
  if (!cma) return "Other";
  if (cma === "Kitchener-Cambridge-Waterloo") return "Waterloo-Kitchener-C";
  return cma;
}

/**
 * Classifies whether a Leadership Board unicorn is no longer an active/independent unicorn
 * (acquired, defunct, bankrupt / creditor protection, or delisted).
 */
export function isFormerUnicorn(status: string | null | undefined): boolean {
  const s = (status || "").toLowerCase();
  return (
    s.includes("acquired") ||
    s.includes("defunct") ||
    s.includes("creditor protection") ||
    s.includes("bankrupt") ||
    s.includes("delisted")
  );
}

/**
 * Computes logarithmic circular medallion diameter (24px–54px) proportional to peak valuation
 * so company scale is immediately readable without overcrowding dense downtown corridors.
 */
export function getValuationMarkerSize(
  kind: "active" | "former" | "radar",
  peakBillions: number
): number {
  if (kind === "radar") return 24;
  const scaled = 28 + Math.log10(Math.max(1, peakBillions)) * 9;
  return Math.round(Math.min(54, Math.max(28, scaled)));
}

/**
 * Generates a crisp 2-3 character monogram fallback for historical companies without a logo file.
 */
export function getCompanyMonogram(name: string): string {
  const cleaned = name
    .replace(/\([^)]*\)/g, " ")
    .replace(/[/&.-]+/g, " ")
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  if (words[0].length <= 3 && words[0] === words[0].toUpperCase()) {
    return words[0];
  }
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/**
 * Deterministically fans out markers that share the exact same building or sit within ~100m
 * so every proportional logo medallion on the city map remains individually clickable.
 */
export function spreadOverlappingPoints<T extends { lat: number; lng: number }>(
  items: T[]
): Array<T & { displayLat: number; displayLng: number }> {
  const THRESHOLD = 0.0009;
  const visited = new Set<number>();
  const result: Array<T & { displayLat: number; displayLng: number }> = items.map((item) => ({
    ...item,
    displayLat: item.lat,
    displayLng: item.lng,
  }));

  for (let i = 0; i < items.length; i++) {
    if (visited.has(i)) continue;
    const cluster: number[] = [i];
    visited.add(i);

    for (let j = i + 1; j < items.length; j++) {
      if (visited.has(j)) continue;
      const dLat = Math.abs(items[i].lat - items[j].lat);
      const dLng = Math.abs(items[i].lng - items[j].lng);
      if (dLat < THRESHOLD && dLng < THRESHOLD) {
        cluster.push(j);
        visited.add(j);
      }
    }

    if (cluster.length > 1) {
      const radius = Math.min(0.0011 + cluster.length * 0.00018, 0.0024);
      cluster.forEach((idx, pos) => {
        const angle = (2 * Math.PI * pos) / cluster.length - Math.PI / 2;
        result[idx].displayLat = items[idx].lat + radius * Math.sin(angle);
        result[idx].displayLng = items[idx].lng + radius * Math.cos(angle) * 1.35;
      });
    }
  }

  return result;
}
