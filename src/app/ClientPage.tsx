"use client";

import { useState, useEffect, useCallback } from "react";
import { CurrencyProvider } from "@/components/CurrencyContext";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import TabNavigation, { type TabKey, TAB_ROUTES } from "@/components/TabNavigation";
import LifetimeSummary from "@/components/LifetimeSummary";
import MasterLedger from "@/components/MasterLedger";
import ValueEpochs from "@/components/charts/ValueEpochs";
import IntensityHeatmap from "@/components/charts/IntensityHeatmap";
import UnicornIntensity from "@/components/charts/UnicornIntensity";
import NarwhalFlow from "@/components/charts/NarwhalFlow";
import SuccessorRadar from "@/components/charts/SuccessorRadar";
import TechHubsMap from "@/components/TechHubsMap";
import CmaAggregates from "@/components/CmaAggregates";
import OnTheCusp from "@/components/OnTheCusp";
import TechEras from "@/components/TechEras";
import VitalityTab from "@/components/VitalityTab";
import CmaRegionalSplit from "@/components/charts/CmaRegionalSplit";
import IndustryLandscape from "@/components/charts/IndustryLandscape";
import GoatFounders from "@/components/GoatFounders";
import LineageTab, { LINEAGE_ROOT_ROUTES } from "@/components/LineageTab";
import ValueConcentration from "@/components/charts/ValueConcentration";
import AboutUs from "@/components/AboutUs";
import SubscribeBanner from "@/components/SubscribeBanner";
import { LINEAGE_ROOTS } from "@/data/lineageData";

import { 
  type UnicornRow, 
  type CmaStatRow, 
  type CuspRow, 
  type CmaMetadataRow 
} from "@/types";

interface Props {
  unicorns: UnicornRow[];
  cmaStats: CmaStatRow[];
  onCusp: CuspRow[];
  cmaMetadata: CmaMetadataRow[];
  initialTab?: TabKey;
  initialRootKey?: keyof typeof LINEAGE_ROOTS;
}

const PATH_TO_TAB: Record<string, { tab: TabKey; rootKey?: keyof typeof LINEAGE_ROOTS }> = {
  "/": { tab: "overview" },
  "/overview": { tab: "overview" },
  "/leadership-board": { tab: "ledger" },
  "/tech-hubs": { tab: "regions" },
  "/compounding-effect": { tab: "lineage", rootKey: "shopify" },
  "/shopify-compounding": { tab: "lineage", rootKey: "shopify" },
  "/blackberry-compounding": { tab: "lineage", rootKey: "blackberry" },
  "/nortel-compounding": { tab: "lineage", rootKey: "nortel" },
  "/cognos-compounding": { tab: "lineage", rootKey: "cognos" },
  "/nrc-compounding": { tab: "lineage", rootKey: "nrc_gov" },
  "/radar": { tab: "radar" },
  "/vitality": { tab: "vitality" },
  "/goat-founders": { tab: "founders" },
  "/about": { tab: "about" },
};

export default function ClientPage({ unicorns, cmaStats, onCusp, cmaMetadata, initialTab = "overview", initialRootKey }: Props) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [activeRootKey, setActiveRootKey] = useState<keyof typeof LINEAGE_ROOTS | undefined>(initialRootKey);
  const [selectedTechHub, setSelectedTechHub] = useState<string | null>(null);

  const handleSelectTechHubFromCard = useCallback((cma: string) => {
    setSelectedTechHub(cma);
    if (typeof window !== "undefined") {
      const el = document.getElementById("tech-hubs-atlas");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, []);

  const handleTabChange = useCallback((tab: TabKey) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const route = TAB_ROUTES[tab];
      if (route) {
        window.history.pushState(null, "", route.href);
        document.title = route.title;
      }
    }
  }, []);

  const handleNavigateCompounding = useCallback((rootKey: keyof typeof LINEAGE_ROOTS) => {
    setActiveRootKey(rootKey);
    setActiveTab("lineage");
    if (typeof window !== "undefined") {
      const route = LINEAGE_ROOT_ROUTES[rootKey];
      if (route) {
        window.history.pushState(null, "", route.href);
        document.title = route.title;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      const match = PATH_TO_TAB[path];
      if (match) {
        setActiveTab(match.tab);
        if (match.rootKey) {
          setActiveRootKey(match.rootKey);
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // ── Calculation Logic for Lifetime Summary ───────────────────────────
  
  // 1. Total Unicorns
  const totalUnicorns = unicorns.length;

  // 2. Aggregate Peak Value
  const aggregatePeak = unicorns.reduce((acc, u) => 
    acc + (parseFloat(u.peakValuationCad2025 || "0") * 1_000_000_000), 0
  );

  // 3. Hub Calculations
  const hubCounts = unicorns.reduce((acc, u) => {
    if (u.hqCma) acc[u.hqCma] = (acc[u.hqCma] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let dominantHub = "Toronto";
  let dominantHubCount = 0;
  for (const [hub, count] of Object.entries(hubCounts)) {
    if (count > dominantHubCount) {
      dominantHub = hub;
      dominantHubCount = count;
    }
  }

  // 4. Dynamic Per-Capita (Using approx populations from 2021/2026 data)
  const CMA_POPULATIONS: Record<string, number> = {
    "Toronto": 6204000,
    "Montréal": 4291000,
    "Vancouver": 2641000,
    "Ottawa-Gatineau": 1488000,
    "Waterloo-Kitchener-C": 575000,
    "Calgary": 1600000,
    "Edmonton": 1500000,
    "Québec City": 840000,
    "St. John's": 213000,
    "Hamilton": 800000,
    "Winnipeg": 850000,
    "Sherbrooke": 173000,
  };

  let highestPerCapita = "Ottawa-Gatineau";
  let highestPerCapitaRate = "0.00";
  
  for (const [hub, count] of Object.entries(hubCounts)) {
    const pop = CMA_POPULATIONS[hub];
    if (pop) {
      const rate = (count / pop) * 1_000_000;
      if (rate > parseFloat(highestPerCapitaRate)) {
        highestPerCapita = hub;
        highestPerCapitaRate = rate.toFixed(1);
      }
    }
  }

  // 5. Deep-Tech Quiet Compounder (Ottawa-Gatineau: historical titan & deep-tech compounder)
  const historicalPowerhouse = "Ottawa-Gatineau";
  const historicalPowerhouseCount = hubCounts[historicalPowerhouse] || 0;

  // 6. Highest Individual Peak
  const highestIndividual = unicorns[0]; // Ordered by peak in page.tsx
  const highestIndividualPeak = parseFloat(highestIndividual?.peakValuationCad2025 || "0") * 1_000_000_000;
  const highestIndividualName = highestIndividual?.companyName || "Nortel / BNR";

  const hubCount = Object.keys(hubCounts).length;

  return (
    <CurrencyProvider>
      <Header />
      <HeroSection 
        totalUnicorns={totalUnicorns}
        aggregatePeak={aggregatePeak}
        hubCount={hubCount}
      />
      <SubscribeBanner />
      <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      <main style={{ minHeight: "60vh" }}>
        {/* ── Overview Tab ─────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="animate-in">
            <LifetimeSummary
              totalUnicorns={totalUnicorns}
              aggregatePeak={aggregatePeak}
              dominantHub={dominantHub}
              dominantHubCount={dominantHubCount}
              highestPerCapita={highestPerCapita}
              highestPerCapitaRate={highestPerCapitaRate}
              historicalPowerhouse={historicalPowerhouse}
              historicalPowerhouseCount={historicalPowerhouseCount}
              highestIndividualPeak={highestIndividualPeak}
              highestIndividualName={highestIndividualName}
            />
            <TechEras />
            <ValueEpochs unicorns={unicorns} />
            <IndustryLandscape data={unicorns} />
            <CmaRegionalSplit data={unicorns} />
          </div>
        )}

        {/* ── Vitality Tab ────────────────────────────────────────── */}
        {activeTab === "vitality" && (
          <VitalityTab unicorns={unicorns} cmaStats={cmaStats} />
        )}

        {/* ── Ledger Tab ──────────────────────────────────────────── */}
        {activeTab === "ledger" && (
          <div className="animate-in">
            <MasterLedger data={unicorns} />
            <ValueConcentration data={unicorns} />
          </div>
        )}

        {/* ── Tech Hubs Tab ─────────────────────────────────────────── */}
        {activeTab === "regions" && (
          <div className="animate-in">
            <TechHubsMap
              unicorns={unicorns}
              onCusp={onCusp}
              cmaMetadata={cmaMetadata}
              selectedHub={selectedTechHub}
              onSelectHub={setSelectedTechHub}
            />
            <CmaAggregates
              unicorns={unicorns}
              cmaMetadata={cmaMetadata}
              onSelectHub={handleSelectTechHubFromCard}
            />
            <UnicornIntensity unicorns={unicorns} />
            <NarwhalFlow />
          </div>
        )}

        {activeTab === "lineage" && (
          <LineageTab initialRootKey={activeRootKey} />
        )}

        {activeTab === "founders" && (
          <GoatFounders onNavigateCompounding={handleNavigateCompounding} />
        )}

        {/* ── Radar Tab ──────────────────────────────────────────── */}
        {activeTab === "radar" && (
          <div className="animate-in">
            <SuccessorRadar />
            <OnTheCusp data={onCusp} />
          </div>
        )}

        {activeTab === "about" && (
          <AboutUs />
        )}
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--border)",
          padding: "2rem",
          textAlign: "center",
          background: "var(--navy)",
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "0.95rem",
            fontWeight: 700,
            color: "var(--white)",
            marginBottom: "0.3rem",
          }}
        >
          Unicorn<span style={{ color: "var(--red)" }}>North</span>
        </div>
        <div
          style={{
            fontFamily: "'Roboto Mono'",
            fontSize: "0.6rem",
            color: "rgba(255,255,255,0.4)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginTop: "1rem",
            display: "flex",
            justifyContent: "center",
            gap: "1.5rem"
          }}
        >
          <span>The Canadian Technology Ecosystem Ledger · 1990–2026</span>
          <a 
            href="/about"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                handleTabChange("about");
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            style={{ 
              background: "none", 
              border: "none", 
              color: "var(--white)", 
              cursor: "pointer", 
              textDecoration: "underline",
              fontSize: "0.6rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em"
            }}
          >
            About Us
          </a>
          <a 
            href="mailto:admin@unicornnorth.com"
            style={{ 
              color: "var(--white)", 
              cursor: "pointer", 
              textDecoration: "underline",
              fontSize: "0.6rem",
              textTransform: "uppercase",
              letterSpacing: "0.08em"
            }}
          >
            Submit Feedback
          </a>
        </div>
      </footer>
    </CurrencyProvider>
  );
}
