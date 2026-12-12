"use client";

import React, { useState, useMemo, useEffect } from "react";
import LineageTree from "./charts/LineageTree";
import { LINEAGE_ROOTS, type LineageNode } from "@/data/lineageData";

export const LINEAGE_ROOT_ROUTES: Record<keyof typeof LINEAGE_ROOTS, { href: string; title: string }> = {
  nortel: {
    href: "/nortel-compounding",
    title: "Nortel Compounding Effect | UnicornNorth",
  },
  nrc_gov: {
    href: "/nrc-compounding",
    title: "NRC Compounding Effect | UnicornNorth",
  },
  cognos: {
    href: "/cognos-compounding",
    title: "Cognos Compounding Effect | UnicornNorth",
  },
  shopify: {
    href: "/shopify-compounding",
    title: "Shopify Compounding Effect | UnicornNorth",
  },
  blackberry: {
    href: "/blackberry-compounding",
    title: "BlackBerry Compounding Effect | UnicornNorth",
  },
};

interface Props {
  initialRootKey?: keyof typeof LINEAGE_ROOTS;
}

export default function LineageTab({ initialRootKey = "shopify" }: Props) {
  const [activeRootKey, setActiveRootKey] = useState<keyof typeof LINEAGE_ROOTS>(initialRootKey);
  const [selectedNode, setSelectedNode] = useState<LineageNode | null>(null);
  const [shopifyCategoryFilter, setShopifyCategoryFilter] = useState<'all' | 'alumni' | 'strategic_partner' | 'lead_investment' | 'canadian_unicorns' | 'us_global_unicorns' | 'acquired'>('all');
  const [blackberryCategoryFilter, setBlackberryCategoryFilter] = useState<'all' | 'alumni' | 'vc_fund' | 'institute' | 'unicorns' | 'acquired' | 'closed'>('all');

  useEffect(() => {
    setActiveRootKey(initialRootKey);
  }, [initialRootKey]);

  const activeRoot = LINEAGE_ROOTS[activeRootKey];

  // Filtered dataset for Shopify & BlackBerry
  const currentTreeData = useMemo(() => {
    const rawData = activeRoot.data || [];

    if (activeRootKey === "shopify") {
      return rawData.filter(node => {
        if (node.id === 'shopify') return true; // Always display root entity

        // Alumni tenure default cutoff (2+ years)
        if (node.category === 'alumni' && node.alumniTenureYears !== undefined) {
          if (node.alumniTenureYears < 2) return false;
        }

        if (shopifyCategoryFilter === 'all') return true;
        if (shopifyCategoryFilter === 'alumni') return node.category === 'alumni';
        if (shopifyCategoryFilter === 'strategic_partner') return node.category === 'strategic_partner';
        if (shopifyCategoryFilter === 'lead_investment') return node.category === 'lead_investment';
        if (shopifyCategoryFilter === 'canadian_unicorns') return node.isUnicorn && node.unicornRegion === 'Canadian';
        if (shopifyCategoryFilter === 'us_global_unicorns') return node.isUnicorn && node.unicornRegion === 'US / Global';
        if (shopifyCategoryFilter === 'acquired') return node.status === 'acquired';

        return true;
      });
    }

    if (activeRootKey === "blackberry") {
      return rawData.filter(node => {
        if (node.id === 'blackberry') return true; // Always display root entity

        if (blackberryCategoryFilter === 'all') return true;
        if (blackberryCategoryFilter === 'alumni') return node.category === 'alumni';
        if (blackberryCategoryFilter === 'vc_fund') return node.category === 'vc_fund';
        if (blackberryCategoryFilter === 'institute') return node.category === 'institute';
        if (blackberryCategoryFilter === 'unicorns') return Boolean(node.isUnicorn);
        if (blackberryCategoryFilter === 'acquired') return node.status === 'acquired';
        if (blackberryCategoryFilter === 'closed') return node.status === 'closed';

        return true;
      });
    }

    return rawData;
  }, [activeRoot, activeRootKey, shopifyCategoryFilter, blackberryCategoryFilter]);

  const shopifyStats = useMemo(() => {
    const d = LINEAGE_ROOTS.shopify.data || [];
    const companies = d.filter(n => n.id !== 'shopify');
    const alumniCount = companies.filter(n => n.category === 'alumni' && (n.alumniTenureYears || 0) >= 2).length;
    const partnerCount = companies.filter(n => n.category === 'strategic_partner').length;
    const leadCount = companies.filter(n => n.category === 'lead_investment').length;
    const canadianUnicornCount = companies.filter(n => n.isUnicorn && n.unicornRegion === 'Canadian').length;
    const usGlobalUnicornCount = companies.filter(n => n.isUnicorn && n.unicornRegion === 'US / Global').length;
    const acquiredCount = companies.filter(n => n.status === 'acquired').length;
    return {
      total: companies.length + 1,
      spinoffs: companies.length,
      alumni: alumniCount,
      partners: partnerCount,
      lead: leadCount,
      canadianUnicorns: canadianUnicornCount,
      usGlobalUnicorns: usGlobalUnicornCount,
      totalUnicorns: canadianUnicornCount + usGlobalUnicornCount,
      acquired: acquiredCount
    };
  }, []);

  const blackberryStats = useMemo(() => {
    const d = LINEAGE_ROOTS.blackberry.data || [];
    const entities = d.filter(n => n.id !== 'blackberry');
    const alumniCount = entities.filter(n => n.category === 'alumni').length;
    const vcFundCount = entities.filter(n => n.category === 'vc_fund').length;
    const instituteCount = entities.filter(n => n.category === 'institute').length;
    const unicornCount = entities.filter(n => n.isUnicorn).length;
    const acquiredCount = entities.filter(n => n.status === 'acquired').length;
    const closedCount = entities.filter(n => n.status === 'closed').length;
    return {
      total: d.length,
      spinoffs: entities.length,
      alumni: alumniCount,
      vcFunds: vcFundCount,
      institutes: instituteCount,
      fundsAndInstitutes: vcFundCount + instituteCount,
      unicorns: unicornCount,
      acquired: acquiredCount,
      closed: closedCount,
    };
  }, []);

  const stats = useMemo(() => {
    if (activeRootKey === "shopify") {
      return {
        total: currentTreeData.length,
        companies: currentTreeData.filter(n => n.type === 'company' && n.id !== 'shopify').length,
        unicorns: currentTreeData.filter(n => n.isUnicorn && n.id !== 'shopify').length
      };
    }
    if (activeRootKey === "blackberry") {
      return {
        total: currentTreeData.length,
        companies: currentTreeData.filter(n => n.type === 'company' && n.id !== 'blackberry').length,
        unicorns: currentTreeData.filter(n => n.isUnicorn && n.id !== 'blackberry').length
      };
    }
    const d = activeRoot.data || [];
    const companies = d.filter(n => n.type === 'company').length;
    const unicorns = d.filter(n => n.isUnicorn).length;
    return { total: d.length, companies, unicorns };
  }, [activeRoot, activeRootKey, currentTreeData]);

  return (
    <section className="section animate-in">
      <div className="section-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem" }}>
          <div>
            <h2 style={{ margin: 0 }}>The Compounding Effect</h2>
            <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.85rem", color: "var(--red)", fontWeight: 600, marginTop: "0.35rem", letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {activeRoot.name} Lineage Tree
            </div>
            <div className="divider" style={{ marginTop: "0.5rem" }} />
            <p style={{ marginBottom: "1rem" }}>
              {activeRootKey === "shopify"
                ? "Mapping 81 high-impact spinoffs, strategic investments, and alumni-founded ventures seeding the global e-commerce ecosystem."
                : activeRoot.description}
            </p>
          </div>
          
          <div style={{ display: "flex", gap: "0.5rem", background: "var(--border-light)", padding: "0.25rem", borderRadius: "6px", flexWrap: "wrap" }}>
            {(Object.keys(LINEAGE_ROOTS) as Array<keyof typeof LINEAGE_ROOTS>).map((key) => {
              const route = LINEAGE_ROOT_ROUTES[key];
              return (
                <a
                  key={key}
                  href={route.href}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                      e.preventDefault();
                      setActiveRootKey(key);
                      setSelectedNode(null);
                      setShopifyCategoryFilter('all');
                      setBlackberryCategoryFilter('all');
                      if (typeof window !== "undefined") {
                        window.history.pushState(null, "", route.href);
                        document.title = route.title;
                      }
                    }
                  }}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "4px",
                    border: "none",
                    textDecoration: "none",
                    background: activeRootKey === key ? "var(--white)" : "transparent",
                    color: activeRootKey === key ? "var(--navy)" : "var(--slate)",
                    fontFamily: "'Roboto Mono'",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    boxShadow: activeRootKey === key ? "0 2px 4px rgba(0,0,0,0.05)" : "none",
                    transition: "all 0.2s"
                  }}
                >
                  {LINEAGE_ROOTS[key].name}
                </a>
              );
            })}
          </div>
        </div>

        {/* ── Prominent Stats Bar ── */}
        <div style={{
          display: "flex",
          gap: "1.75rem",
          marginTop: "0.5rem",
          padding: "1rem 1.5rem",
          background: "var(--navy)",
          borderRadius: "8px",
          color: "white",
          flexWrap: "wrap"
        }}>
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1 }}>
              {stats.total}
            </div>
            <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Total Entities Displayed</div>
          </div>

          {activeRootKey === "shopify" ? (
            <>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#FB923C" }}>
                  {shopifyStats.alumni}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Alumni Founded (2+ Yrs)</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#60A5FA" }}>
                  {shopifyStats.partners}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Ventures Partners</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#34D399" }}>
                  {shopifyStats.lead}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Lead Investments</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "var(--gold)" }}>
                  {shopifyStats.canadianUnicorns} <span style={{ fontSize: "1rem", fontWeight: 400 }}>🇨🇦</span>
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>
                  {shopifyStats.canadianUnicorns === 1 ? "Canadian Unicorn" : "Canadian Unicorns"} (Excl. Shopify)
                </div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#93C5FD" }}>
                  {shopifyStats.usGlobalUnicorns} <span style={{ fontSize: "1rem", fontWeight: 400 }}>🇺🇸</span>
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>US / Global Unicorns</div>
              </div>
            </>
          ) : activeRootKey === "blackberry" ? (
            <>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#FB923C" }}>
                  {blackberryStats.alumni}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Alumni Startups</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#60A5FA" }}>
                  {blackberryStats.fundsAndInstitutes}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>VC Funds & Institutes</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "#C084FC" }}>
                  {blackberryStats.acquired}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Acquired</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "1.5rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "var(--gold)" }}>
                  {blackberryStats.unicorns} <span style={{ fontSize: "1rem", fontWeight: 400 }}>🇨🇦</span>
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>
                  {blackberryStats.unicorns === 1 ? "Canadian Unicorn" : "Canadian Unicorns"} (Excl. BlackBerry)
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "2rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1 }}>
                  {stats.companies}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Companies</div>
              </div>
              <div style={{ borderLeft: "1px solid rgba(255,255,255,0.15)", paddingLeft: "2rem" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, lineHeight: 1, color: "var(--gold)" }}>
                  {stats.unicorns}
                </div>
                <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.6rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.7, marginTop: "0.25rem" }}>Unicorn-Class</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Shopify Inclusion & Exclusion Criteria Box ── */}
      {activeRootKey === "shopify" && (
        <div style={{
          margin: "1rem 0 1.25rem 0",
          padding: "1.25rem 1.5rem",
          background: "var(--paper-warm)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem"
        }}>
          <div>
            <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.95rem", color: "#065F46", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <span>✅</span> <strong>Inclusion Criteria</strong>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.82rem", lineHeight: 1.55, color: "var(--slate)" }}>
              <li>
                <strong>Alumni Founded:</strong> Companies founded by former Shopify employees who worked at Shopify for <strong>2+ years</strong> (standard baseline).
              </li>
              <li>
                <strong>Ventures Partners & Preferred Suppliers:</strong> Companies scaling substantially from receiving <em>both</em> significant Shopify Ventures investment and official preferred supplier status for merchants.
              </li>
              <li>
                <strong>Alumni/Exec Lead Investments:</strong> Companies where Shopify personnel or executives served as lead investors in funding rounds (5 documented cases).
              </li>
              <li>
                <strong>Acquired Alumni Startups:</strong> Companies founded by alumni that were acquired remain fully documented in the tree.
              </li>
            </ul>
          </div>

          <div style={{ borderLeft: "1px solid var(--border-light)", paddingLeft: "1.5rem" }}>
            <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.95rem", color: "#991B1B", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <span>🚫</span> <strong>Exclusion Criteria</strong>
            </h4>
            <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.82rem", lineHeight: 1.55, color: "var(--slate)" }}>
              <li>
                <strong>Wound Down Ventures:</strong> Companies founded by alumni that were wound down or liquidated are excluded from this dataset.
              </li>
              <li>
                <strong>Generic 3rd-Party App Store Tools:</strong> Unaffiliated App Store developers without strategic equity investment, alumni leadership, or official preferred supplier status.
              </li>
              <li>
                <strong>Root Entity in Unicorn Counts:</strong> Shopify itself is displayed as the root anchor of the tree, but is excluded from the Canadian Unicorn count (which counts only spinoff/ecosystem Canadian unicorns such as Turbopuffer).
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* ── Interactive Category Filters ── */}
      {activeRootKey === "shopify" && (
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1rem",
          padding: "0.75rem 1rem",
          background: "#F8FAFC",
          borderRadius: "6px",
          border: "1px solid var(--border)"
        }}>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <button
              onClick={() => setShopifyCategoryFilter('all')}
              style={filterBtnStyle(shopifyCategoryFilter === 'all', '#0F172A')}
            >
              All Entities ({shopifyStats.spinoffs})
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('alumni')}
              style={filterBtnStyle(shopifyCategoryFilter === 'alumni', '#EA580C')}
            >
              🟠 Alumni Founded ({shopifyStats.alumni})
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('strategic_partner')}
              style={filterBtnStyle(shopifyCategoryFilter === 'strategic_partner', '#2563EB')}
            >
              🔵 Ventures Partners ({shopifyStats.partners})
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('lead_investment')}
              style={filterBtnStyle(shopifyCategoryFilter === 'lead_investment', '#059669')}
            >
              🟢 Lead Investments (5)
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('canadian_unicorns')}
              style={filterBtnStyle(shopifyCategoryFilter === 'canadian_unicorns', '#F59E0B')}
            >
              ★ 🇨🇦 {shopifyStats.canadianUnicorns === 1 ? "Canadian Unicorn" : "Canadian Unicorns"} ({shopifyStats.canadianUnicorns} · excl. Shopify)
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('us_global_unicorns')}
              style={filterBtnStyle(shopifyCategoryFilter === 'us_global_unicorns', '#3B82F6')}
            >
              ★ 🇺🇸 US/Global Unicorns ({shopifyStats.usGlobalUnicorns})
            </button>
            <button
              onClick={() => setShopifyCategoryFilter('acquired')}
              style={filterBtnStyle(shopifyCategoryFilter === 'acquired', '#7C3AED')}
            >
              📦 Acquired ({shopifyStats.acquired})
            </button>
          </div>
        </div>
      )}

      {/* ── BlackBerry Inclusion & Exclusion Criteria Box ── */}
      {activeRootKey === "blackberry" && (
        <div style={{
          margin: "1rem 0 1.25rem 0",
          padding: "1.25rem 1.5rem",
          background: "var(--paper-warm)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
        }}>
          <div style={{
            fontFamily: "'Roboto Mono'",
            fontSize: "0.7rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--red)",
            marginBottom: "0.85rem",
            paddingBottom: "0.6rem",
            borderBottom: "1px solid var(--border-light)"
          }}>
            First Draft · Preliminary Dataset — Additional sources pending; feedback & contributions welcome
          </div>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.5rem"
          }}>
            <div>
              <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.95rem", color: "#065F46", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span>✅</span> <strong>Inclusion Criteria</strong>
              </h4>
              <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.82rem", lineHeight: 1.55, color: "var(--slate)" }}>
                <li>
                  <strong>Alumni-Founded Startups:</strong> Companies founded or co-founded by former BlackBerry / Research In Motion (RIM) engineers, product leaders, and executives with <strong>more than 2 years of experience</strong> at BlackBerry.
                </li>
                <li>
                  <strong>Acquired & Closed Alumni Ventures:</strong> Notable alumni exits (e.g., Magnet Forensics, Auvik Networks, Kindred AI, Well.ca, Rypple, Panacis) as well as documented closed startups (marked <code>[CLOSED]</code> in this preliminary draft) are included for historical completeness.
                </li>
                <li>
                  <strong>Founder-Backed VC Funds & Research Institutes:</strong> Institutional anchors directly endowed or launched by BlackBerry co-founders (Quantum Valley Investments, Perimeter Institute for Theoretical Physics, and CIGI).
                </li>
                <li>
                  <strong>Preliminary Working Draft:</strong> First-draft dataset of 29 documented entities; further sources are being examined to expand coverage.
                </li>
              </ul>
            </div>

            <div style={{ borderLeft: "1px solid var(--border-light)", paddingLeft: "1.5rem" }}>
              <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "0.95rem", color: "#991B1B", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span>🚫</span> <strong>Exclusion Criteria</strong>
              </h4>
              <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "0.82rem", lineHeight: 1.55, color: "var(--slate)" }}>
                <li>
                  <strong>Unaffiliated Waterloo Ecosystem Companies:</strong> Waterloo-region startups or university spinouts without a documented BlackBerry / RIM founder or co-founder lineage.
                </li>
                <li>
                  <strong>Short-Tenure Alumni (≤ 2 Years):</strong> Startups founded by former BlackBerry employees with 2 years or less of tenure at BlackBerry are excluded from the table.
                </li>
                <li>
                  <strong>Non-Founder Employees & Advisors:</strong> Ventures where BlackBerry alumni participated solely as later-stage employees, advisors, or minor non-lead angel investors rather than founders or institutional creators.
                </li>
                <li>
                  <strong>Unverified / Pending Submissions:</strong> Companies whose BlackBerry connection, founding year, or status has not yet been verified across primary sources.
                </li>
                <li>
                  <strong>Root Entity in Unicorn Counts:</strong> BlackBerry (RIM) itself is displayed as the root anchor of the tree, but is excluded from the Canadian Unicorn count (which counts only alumni-founded Canadian unicorns such as Magnet Forensics).
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ── BlackBerry Interactive Category Filters ── */}
      {activeRootKey === "blackberry" && (
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1rem",
          padding: "0.75rem 1rem",
          background: "#F8FAFC",
          borderRadius: "6px",
          border: "1px solid var(--border)"
        }}>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <button
              onClick={() => setBlackberryCategoryFilter('all')}
              style={filterBtnStyle(blackberryCategoryFilter === 'all', '#0F172A')}
            >
              All Entities ({blackberryStats.spinoffs})
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('alumni')}
              style={filterBtnStyle(blackberryCategoryFilter === 'alumni', '#EA580C')}
            >
              🟠 Alumni Startups ({blackberryStats.alumni})
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('vc_fund')}
              style={filterBtnStyle(blackberryCategoryFilter === 'vc_fund', '#059669')}
            >
              🟢 Alumni VC Funds ({blackberryStats.vcFunds})
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('institute')}
              style={filterBtnStyle(blackberryCategoryFilter === 'institute', '#2563EB')}
            >
              🔵 Research Institutes ({blackberryStats.institutes})
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('unicorns')}
              style={filterBtnStyle(blackberryCategoryFilter === 'unicorns', '#F59E0B')}
            >
              ★ 🇨🇦 {blackberryStats.unicorns === 1 ? "Canadian Unicorn" : "Canadian Unicorns"} ({blackberryStats.unicorns} · excl. BlackBerry)
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('acquired')}
              style={filterBtnStyle(blackberryCategoryFilter === 'acquired', '#7C3AED')}
            >
              📦 Acquired ({blackberryStats.acquired})
            </button>
            <button
              onClick={() => setBlackberryCategoryFilter('closed')}
              style={filterBtnStyle(blackberryCategoryFilter === 'closed', '#475569')}
            >
              ⚫ Closed ({blackberryStats.closed})
            </button>
          </div>
        </div>
      )}

      {/* ── Tree & Side Panel Drawer ── */}
      <div style={{ display: "grid", gridTemplateColumns: selectedNode ? "1fr 340px" : "1fr", gap: "1.5rem", transition: "all 0.3s ease" }}>
        <div className="card" style={{ padding: "1rem", minHeight: "650px", display: "flex", flexDirection: "column" }}>
          <LineageTree 
            data={currentTreeData} 
            onNodeClick={(node) => setSelectedNode(node)} 
            activeRootKey={activeRootKey}
          />
        </div>

        {selectedNode && (
          <div className="animate-in" style={{ position: "sticky", top: "2rem", height: "fit-content" }}>
            <div className="card" style={{ 
              background: selectedNode.isUnicorn ? "#0F172A" : "var(--navy)", 
              color: "white", 
              border: selectedNode.isUnicorn ? (activeRootKey === 'shopify' ? (selectedNode.unicornRegion === 'Canadian' ? "2px solid #F59E0B" : "2px solid #3B82F6") : "2px solid #F59E0B") : "1px solid var(--border)",
              boxShadow: selectedNode.isUnicorn ? "0 4px 20px rgba(0, 0, 0, 0.4)" : "none"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem", alignItems: "center" }}>
                <span className="badge" style={{
                  background: selectedNode.status === 'closed'
                    ? "rgba(148, 163, 184, 0.25)"
                    : selectedNode.category === 'alumni'
                      ? "rgba(234, 88, 12, 0.25)"
                      : (selectedNode.category === 'strategic_partner' || selectedNode.category === 'institute')
                        ? "rgba(37, 99, 235, 0.25)"
                        : (selectedNode.category === 'lead_investment' || selectedNode.category === 'vc_fund')
                          ? "rgba(5, 150, 105, 0.25)"
                          : "rgba(255,255,255,0.15)",
                  color: selectedNode.status === 'closed'
                    ? "#CBD5E1"
                    : selectedNode.category === 'alumni'
                      ? "#FFEDD5"
                      : (selectedNode.category === 'strategic_partner' || selectedNode.category === 'institute')
                        ? "#BFDBFE"
                        : (selectedNode.category === 'lead_investment' || selectedNode.category === 'vc_fund')
                          ? "#A7F3D0"
                          : "white",
                  fontSize: "0.7rem",
                  padding: "0.25rem 0.6rem",
                  borderRadius: "4px",
                  fontWeight: 600
                }}>
                  {selectedNode.category === 'alumni'
                    ? (selectedNode.status === 'closed' ? 'ALUMNI STARTUP (CLOSED)' : 'ALUMNI STARTUP')
                    : selectedNode.category === 'strategic_partner'
                      ? 'VENTURES PARTNER'
                      : selectedNode.category === 'lead_investment'
                        ? 'LEAD INVESTMENT'
                        : selectedNode.category === 'vc_fund'
                          ? 'ALUMNI VC FUND'
                          : selectedNode.category === 'institute'
                            ? 'ALUMNI INSTITUTE'
                            : selectedNode.type.toUpperCase()}
                </span>
                <button 
                  onClick={() => setSelectedNode(null)}
                  style={{ background: "none", border: "none", color: "white", cursor: "pointer", opacity: 0.6, fontSize: "1.2rem" }}
                >
                  ✕
                </button>
              </div>
              
              <h3 style={{ color: "white", marginBottom: "0.25rem", fontSize: "1.35rem" }}>{selectedNode.name}</h3>
              
              <div style={{ fontFamily: "'Roboto Mono'", fontSize: "0.8rem", color: selectedNode.isUnicorn ? "#F59E0B" : "var(--gold)", marginBottom: "1rem" }}>
                Est. {selectedNode.year || "Foundational"} {selectedNode.status ? `· [${selectedNode.status.toUpperCase()}]` : ''}
              </div>

              <div style={{ fontSize: "0.88rem", lineHeight: 1.6, opacity: 0.9, marginBottom: "1.25rem" }}>
                {selectedNode.description}
              </div>

              {(selectedNode.connection || selectedNode.shopifyConnection) && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.75rem", marginBottom: "0.75rem" }}>
                  <div className="data-label" style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>
                    {activeRootKey === "shopify" ? "Shopify Connection" : activeRootKey === "blackberry" ? "BlackBerry Connection" : "Anchor Connection"}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#E2E8F0" }}>{selectedNode.connection || selectedNode.shopifyConnection}</div>
                </div>
              )}

              {selectedNode.capitalRaised && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.75rem", marginBottom: "0.75rem" }}>
                  <div className="data-label" style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>
                    Capital Raised / Funding
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#E2E8F0" }}>{selectedNode.capitalRaised}</div>
                </div>
              )}

              {selectedNode.industryFocus && (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "0.75rem", marginBottom: "0.75rem" }}>
                  <div className="data-label" style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.2rem" }}>
                    Industry Focus
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#E2E8F0" }}>{selectedNode.industryFocus}</div>
                </div>
              )}

              {selectedNode.isUnicorn && (
                <div style={{ 
                  marginTop: "1rem", 
                  padding: "0.75rem", 
                  background: activeRootKey === 'shopify' && selectedNode.unicornRegion !== 'Canadian' ? "rgba(59, 130, 246, 0.12)" : "rgba(245, 158, 11, 0.12)", 
                  borderRadius: "6px", 
                  border: activeRootKey === 'shopify' && selectedNode.unicornRegion !== 'Canadian' ? "1px solid #3B82F6" : "1px solid #F59E0B" 
                }}>
                  <div style={{ fontSize: "0.75rem", color: activeRootKey === 'shopify' && selectedNode.unicornRegion !== 'Canadian' ? "#60A5FA" : "#F59E0B", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.3rem" }}>
                    <span>★</span> {activeRootKey === 'shopify' ? (selectedNode.unicornRegion === 'Canadian' ? '🇨🇦 CANADIAN UNICORN' : '🇺🇸 US / GLOBAL STRATEGIC UNICORN') : activeRootKey === 'blackberry' ? '🇨🇦 CANADIAN UNICORN' : 'UNICORN-CLASS'} ($1B+ Valuation)
                  </div>
                  <div style={{ fontSize: "0.78rem", opacity: 0.85, marginTop: "0.25rem" }}>
                    {selectedNode.id === 'shopify' || selectedNode.id === 'blackberry'
                      ? 'Root anchor entity — confirmed Canadian Unicorn on the national leadership ledger (excluded from spinoff unicorn counts above).'
                      : activeRootKey === 'shopify' 
                        ? (selectedNode.unicornRegion === 'Canadian' 
                            ? 'Confirmed Canadian Unicorn listed on the national leadership ledger.' 
                            : 'International portfolio unicorn backed by Shopify Ventures / partner integration.')
                        : activeRootKey === 'blackberry'
                          ? 'Confirmed Canadian Unicorn listed on the national leadership ledger.'
                          : 'Unicorn-class company originating from anchor ecosystem lineage.'}
                  </div>
                </div>
              )}
            </div>
            
            <div style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "var(--slate-light)", textAlign: "center" }}>
              Click another node to inspect or ✕ to close
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: "2rem", color: "var(--slate-light)", fontSize: "0.85rem", maxWidth: "850px" }}>
        <h4 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>How this map works</h4>
        <p>
          Each node represents a major institutional anchor or a significant commercial entity. 
          Connections indicate direct spinoffs (founders leaving to start a new company),{" "}
          {activeRootKey === "shopify" ? (
            <>
              strategic equity investments by Shopify Ventures, or executive angel lead positions. 
              This visualization tracks the <strong>Shopify Compounding Effect</strong>—how a single commerce hub seeds dozens of high-value ventures across global markets.
            </>
          ) : activeRootKey === "blackberry" ? (
            <>
              founder-backed venture funds such as Quantum Valley Investments, and globally renowned research institutes including the Perimeter Institute for Theoretical Physics and CIGI. 
              This visualization tracks the <strong>BlackBerry Compounding Effect</strong>—how Waterloo’s mobile pioneer seeded a multi-generational deep-tech, cybersecurity, and IoT ecosystem across Canada and beyond.
            </>
          ) : (
            <>
              executive angel investments, or institutional tech lineage. 
              This visualization tracks the <strong>{activeRoot.name} Compounding Effect</strong>—how a major innovation anchor seeds dozens of high-value ventures across Canadian and global tech ecosystems.
            </>
          )}
        </p>
        <div style={{ 
          marginTop: "1.5rem", 
          paddingTop: "1rem", 
          borderTop: "1px solid var(--border-light)", 
          fontSize: "0.75rem", 
          fontStyle: "italic",
          opacity: 0.8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          {activeRootKey === "shopify" ? (
            <span style={{ lineHeight: "1.5" }}>
              Shopify compounding tree dataset curated courtesy of Larry MacDonald (working copy of 81 companies, mid-2026). If any corrections are needed, send them to{" "}
              <a href="mailto:admin@unicornnorth.com" style={{ color: "var(--red)", textDecoration: "underline" }}>
                admin@unicornnorth.com
              </a>
              . Learn more in Larry MacDonald’s book,{" "}
              <a
                href="https://www.amazon.ca/Shopify-Story-commerce-Empowering-Entrepreneurs/dp/1770417494"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--red)", textDecoration: "underline" }}
              >
                The Shopify Story
              </a>{" "}
              and his blog,{" "}
              <a
                href="https://shopify1000.substack.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--red)", textDecoration: "underline" }}
              >
                Shopify’s Journey
              </a>
              .
            </span>
          ) : activeRootKey === "blackberry" ? (
            <span style={{ lineHeight: "1.5" }}>
              BlackBerry legacy tree dataset (first draft of 29 alumni startups, VC funds, and research institutes) curated courtesy of Larry MacDonald, drawing on community sources including LinkedIn posts by Tri Ho (Co-Founder, Futurify) — further sources pending. Feedback, additions, and corrections are welcome at{" "}
              <a href="mailto:admin@unicornnorth.com" style={{ color: "var(--red)", textDecoration: "underline" }}>
                admin@unicornnorth.com
              </a>
              . Learn more in Larry MacDonald’s book,{" "}
              <a
                href="https://www.amazon.ca/Shopify-Story-commerce-Empowering-Entrepreneurs/dp/1770417494"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--red)", textDecoration: "underline" }}
              >
                The Shopify Story
              </a>{" "}
              and his blog,{" "}
              <a
                href="https://shopify1000.substack.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--red)", textDecoration: "underline" }}
              >
                Shopify’s Journey
              </a>
              .
            </span>
          ) : (
            <span>Source: Lineage data inspired by research from Doyletech Corporation.</span>
          )}
        </div>
      </div>
    </section>
  );
}

function filterBtnStyle(active: boolean, color: string): React.CSSProperties {
  return {
    padding: "0.35rem 0.75rem",
    borderRadius: "4px",
    border: active ? `1px solid ${color}` : "1px solid var(--border)",
    background: active ? color : "white",
    color: active ? "white" : "var(--navy)",
    fontFamily: "'Roboto Mono'",
    fontSize: "0.72rem",
    fontWeight: active ? 700 : 500,
    cursor: "pointer",
    transition: "all 0.15s ease"
  };
}
