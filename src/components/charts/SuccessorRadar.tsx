"use client";

import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from "recharts";

const cuspData = [
  { name: "Solace", cma: "Ottawa-Gatineau", val: 616, growth: 70, sector: "Deep-Tech" },
  { name: "Mindbridge.ai", cma: "Ottawa-Gatineau", val: 565, growth: 60, sector: "Deep-Tech" },
  { name: "Dominion Dynamics", cma: "Ottawa-Gatineau", val: 550, growth: 90, sector: "Defence Technology" },
  { name: "Field Effect Software", cma: "Ottawa-Gatineau", val: 500, growth: 100, sector: "Cybersecurity" },
  { name: "Subterra", cma: "Toronto", val: 668, growth: 75, sector: "CleanTech" },
  { name: "Salt XC", cma: "Toronto", val: 514, growth: 65, sector: "MarTech" },
  { name: "Ecopia AI", cma: "Toronto", val: 616, growth: 80, sector: "AI" },
  { name: "Float Financial", cma: "Toronto", val: 550, growth: 42.4, sector: "Fintech" },
  { name: "Klue", cma: "Vancouver", val: 770, growth: 85, sector: "SaaS" },
  { name: "Vendasta", cma: "Saskatoon", val: 719, growth: 65, sector: "SaaS" },
  { name: "Vidyard", cma: "Waterloo-Kitchener-C", val: 616, growth: 60, sector: "MarTech" },
  { name: "Certn", cma: "Victoria", val: 616, growth: 75, sector: "Trust & ID" },
  { name: "Kardium", cma: "Vancouver", val: 616, growth: 70, sector: "Medtech" },
  { name: "Cyclic Materials", cma: "Toronto", val: 719, growth: 85, sector: "Cleantech" },
  { name: "Eavor Technologies", cma: "Calgary", val: 668, growth: 90, sector: "Energy-Tech" },
  { name: "GHGSat", cma: "Montréal", val: 616, growth: 65, sector: "Spacetech" },
  { name: "Blackline Safety", cma: "Calgary", val: 850, growth: 60, sector: "IoT/Safety" },
  { name: "Colab Software", cma: "St. John's", val: 700, growth: 80, sector: "Engineering Software" },
  { name: "Spellbook", cma: "St. John's", val: 490, growth: 85, sector: "Legal AI" },
  { name: "Electrovaya", cma: "Toronto", val: 700, growth: 70, sector: "Energy Storage / Batteries" },
  { name: "Relay", cma: "Toronto", val: 400, growth: 85, sector: "Fintech (SMB banking)" },
];

export default function SuccessorRadar() {
  return (
    <section id="radar" className="section">
      <div className="section-header">
        <h2>The Successor Radar</h2>
        <div className="divider" />
        <p>Companies on the cusp ($400M–$1B CAD) plotted by estimated valuation vs. growth trajectory. Bubble size = valuation.</p>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={420}>
          <ScatterChart margin={{ top: 20, right: 40, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis
              type="number"
              dataKey="val"
              name="Valuation"
              unit="M"
              tick={{ fontFamily: "'Roboto Mono'", fontSize: 11, fill: "var(--slate-light)" }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              label={{
                value: "Est. Valuation ($M CAD)",
                position: "insideBottom",
                offset: -5,
                style: { fontFamily: "'Roboto Mono'", fontSize: 10, fill: "var(--slate-light)" },
              }}
            />
            <YAxis
              type="number"
              dataKey="growth"
              name="Growth"
              unit="%"
              tick={{ fontFamily: "'Roboto Mono'", fontSize: 11, fill: "var(--slate-light)" }}
              axisLine={false}
              tickLine={false}
              label={{
                value: "Growth Score",
                angle: -90,
                position: "insideLeft",
                style: { fontFamily: "'Roboto Mono'", fontSize: 10, fill: "var(--slate-light)" },
              }}
            />
            <ZAxis type="number" dataKey="val" range={[60, 420]} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div
                    style={{
                      background: "var(--paper)",
                      border: "1px solid var(--border)",
                      borderRadius: 2,
                      padding: "0.5rem 0.75rem",
                      fontFamily: "'Roboto Mono'",
                      fontSize: 11,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: "var(--navy)" }}>{d.name}</div>
                    <div style={{ color: "var(--slate)" }}>{d.cma} · {d.sector}</div>
                    <div style={{ color: "var(--burgundy)" }}>~${d.val}M CAD · {d.growth}% YoY Growth</div>
                  </div>
                );
              }}
            />
            <Scatter
              data={cuspData}
              fill="var(--navy)"
              fillOpacity={0.6}
              stroke="var(--navy)"
              strokeWidth={1}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      <div
        style={{
          marginTop: "0.75rem",
          fontSize: "0.65rem",
          fontFamily: "'Roboto Mono'",
          color: "var(--text-secondary)",
          opacity: 0.8,
          letterSpacing: "0.02em",
          textAlign: "left",
        }}
      >
        * Estimated valuations are inflation-adjusted to 2026 CAD annually each December using Statistics Canada All-Items CPI (+2.7% for 2026) for companies older than 12 months. Companies added or refreshed within the prior 12 months remain at their last reported valuation until the following December, and publicly traded Radar companies are audited annually for new peak market caps.
      </div>
    </section>
  );
}
