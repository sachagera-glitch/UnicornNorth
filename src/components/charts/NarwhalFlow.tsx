"use client";

import { useState } from "react";

interface SankeyNode { id: string; label: string; x: number; color: string; }
interface SankeyLink { source: string; target: string; value: number; }

const NODES: SankeyNode[] = [
  { id: "canada", label: "Canada ($2.34T)", x: 0, color: "#00204E" },
  { id: "ontario", label: "Ontario", x: 1, color: "#003080" },
  { id: "quebec", label: "Québec", x: 1, color: "#003080" },
  { id: "bc", label: "British Columbia", x: 1, color: "#003080" },
  { id: "atlantic", label: "Atlantic", x: 1, color: "#003080" },
  { id: "prairies", label: "Prairies", x: 1, color: "#003080" },
  { id: "ottawa", label: "Ottawa-Gat.", x: 2, color: "#8B0000" },
  { id: "toronto", label: "Toronto", x: 2, color: "#8B0000" },
  { id: "kwc", label: "Kitchener", x: 2, color: "#8B0000" },
  { id: "montreal", label: "Montréal", x: 2, color: "#8B0000" },
  { id: "vancouver", label: "Vancouver", x: 2, color: "#8B0000" },
  { id: "calgary", label: "Calgary", x: 2, color: "#8B0000" },
  { id: "atlantic_cma", label: "Atlantic CMAs", x: 2, color: "#8B0000" },
  { id: "telecom", label: "Telecom", x: 3, color: "#C9A84C" },
  { id: "ecommerce", label: "E-commerce", x: 3, color: "#C9A84C" },
  { id: "software", label: "Software", x: 3, color: "#C9A84C" },
  { id: "ai", label: "AI/DeepTech", x: 3, color: "#C9A84C" },
  { id: "fintech", label: "Fintech", x: 3, color: "#C9A84C" },
  { id: "health", label: "Health", x: 3, color: "#C9A84C" },
  { id: "other_sector", label: "Other", x: 3, color: "#C9A84C" },
];

const LINKS: SankeyLink[] = [
  // Canada to Provinces (Exact 2026 CAD sum: $2,335.27B)
  { source: "canada", target: "ontario", value: 2083.29 },
  { source: "canada", target: "quebec", value: 122.64 },
  { source: "canada", target: "bc", value: 112.67 },
  { source: "canada", target: "atlantic", value: 4.21 },
  { source: "canada", target: "prairies", value: 12.46 },
  
  // Provinces to CMAs
  { source: "ontario", target: "ottawa", value: 1531.05 },
  { source: "ontario", target: "toronto", value: 390.04 },
  { source: "ontario", target: "kwc", value: 162.20 },
  { source: "quebec", target: "montreal", value: 122.64 },
  { source: "bc", target: "vancouver", value: 112.67 },
  { source: "prairies", target: "calgary", value: 12.46 },
  { source: "atlantic", target: "atlantic_cma", value: 4.21 },

  // Ottawa Sectors (1531.05)
  { source: "ottawa", target: "telecom", value: 1133.71 },
  { source: "ottawa", target: "ecommerce", value: 308.10 },
  { source: "ottawa", target: "software", value: 34.09 },
  { source: "ottawa", target: "health", value: 14.22 },
  { source: "ottawa", target: "ai", value: 3.00 },
  { source: "ottawa", target: "other_sector", value: 37.93 },

  // Toronto Sectors (390.04)
  { source: "toronto", target: "software", value: 141.92 },
  { source: "toronto", target: "ai", value: 71.36 },
  { source: "toronto", target: "fintech", value: 20.16 },
  { source: "toronto", target: "health", value: 7.29 },
  { source: "toronto", target: "ecommerce", value: 6.34 },
  { source: "toronto", target: "other_sector", value: 142.97 },

  // Kitchener Sectors (162.20)
  { source: "kwc", target: "telecom", value: 133.51 },
  { source: "kwc", target: "software", value: 22.60 },
  { source: "kwc", target: "other_sector", value: 6.09 },

  // Montreal / Quebec Sectors (122.64)
  { source: "montreal", target: "software", value: 65.11 },
  { source: "montreal", target: "fintech", value: 23.04 },
  { source: "montreal", target: "ecommerce", value: 12.74 },
  { source: "montreal", target: "other_sector", value: 10.63 },
  { source: "montreal", target: "telecom", value: 4.93 },
  { source: "montreal", target: "ai", value: 4.84 },
  { source: "montreal", target: "health", value: 1.35 },

  // Vancouver / BC Sectors (112.67)
  { source: "vancouver", target: "telecom", value: 47.24 },
  { source: "vancouver", target: "other_sector", value: 25.64 },
  { source: "vancouver", target: "health", value: 19.68 },
  { source: "vancouver", target: "software", value: 12.33 },
  { source: "vancouver", target: "ai", value: 2.70 },
  { source: "vancouver", target: "ecommerce", value: 2.57 },
  { source: "vancouver", target: "fintech", value: 2.51 },

  // Calgary / Prairies & Atlantic (12.46 & 4.21)
  { source: "calgary", target: "software", value: 3.49 },
  { source: "calgary", target: "fintech", value: 1.44 },
  { source: "calgary", target: "other_sector", value: 7.53 },
  { source: "atlantic_cma", target: "fintech", value: 4.21 },
];

export default function NarwhalFlow() {
  const [hoveredLink, setHoveredLink] = useState<number | null>(null);
  const W = 1050, H = 500, PAD = 100, NODE_W = 16;
  const levelX = [0,1,2,3].map(l => PAD + l * ((W - 2*PAD - NODE_W) / 3));

  const nodePositions: Record<string, {x:number;y:number;h:number}> = {};
  [0,1,2,3].forEach(l => {
    const nodesInLevel = NODES.filter(n => n.x === l);
    const levelTotal = l === 0 ? 2335.27 : LINKS.filter(link => {
      const targetNode = NODES.find(n => n.id === link.target);
      return targetNode && targetNode.x === l;
    }).reduce((sum, link) => sum + link.value, 0);

    const availH = H - 2*PAD;
    const scale = availH / (levelTotal || 1);
    
    let currentY = PAD;
    nodesInLevel.forEach((node) => {
      const nodeValue = l === 0 ? 2335.27 : LINKS.filter(link => 
        (l === 1 || l === 2 || l === 3) && link.target === node.id
      ).reduce((sum, link) => sum + link.value, 0);
      
      const h = Math.max(nodeValue * scale, 2); // Minimum 2px height
      nodePositions[node.id] = { x: levelX[l], y: currentY, h: h };
      currentY += h + 8;
    });

    // Center the level
    const totalLevelH = currentY - PAD - 8;
    const offset = (availH - totalLevelH) / 2;
    nodesInLevel.forEach(node => {
      nodePositions[node.id].y += offset;
    });
  });

  const linkPaths = LINKS.map((link, i) => {
    const src = nodePositions[link.source], tgt = nodePositions[link.target];
    if (!src || !tgt) return null;
    
    // For a real Sankey, we'd need to track offsets within the node. 
    // For now, we'll just use the center for simpler implementation, 
    // but the thickness will be proportional.
    const srcX = src.x + NODE_W, srcY = src.y + src.h/2;
    const tgtX = tgt.x, tgtY = tgt.y + tgt.h/2;
    const midX = (srcX + tgtX) / 2;
    const scale = (H - 2*PAD) / 2335.27;
    return {
      path: `M${srcX},${srcY} C${midX},${srcY} ${midX},${tgtY} ${tgtX},${tgtY}`,
      thickness: Math.max(link.value * scale, 1.5), index: i,
    };
  });

  return (
    <section id="flow" className="section">
      <div className="section-header">
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="var(--navy)" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM17.2929 14.7071L12.7071 19.2929C12.3166 19.6834 11.6834 19.6834 11.2929 19.2929L6.70711 14.7071C6.31658 14.3166 6.31658 13.6834 6.70711 13.2929C7.09763 12.9024 7.7308 12.9024 8.12132 13.2929L11 16.1716V7C11 6.44772 11.4477 6 12 6C12.5523 6 13 6.44772 13 7V16.1716L15.8787 13.2929C16.2692 12.9024 16.9024 12.9024 17.2929 13.2929C17.6834 13.6834 17.6834 14.3166 17.2929 14.7071Z" fillOpacity="0.2"/>
            <path d="M13 2L15 4L13 6V2Z" fill="var(--red)"/>
            <path d="M12 8C13.1046 8 14 7.10457 14 6C14 4.89543 13.1046 4 12 4C10.8954 4 10 4.89543 10 6C10 7.10457 10.8954 8 12 8Z" fill="var(--navy)"/>
          </svg>
          The Narwhal Flow
        </h2>
        <div className="divider" />
        <p>Value distribution: National → Province → CMA → Sector.</p>
      </div>
      <div className="chart-container" style={{ overflowX: "auto" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", minWidth: 600 }}>
          {linkPaths.map(lp => lp && (
            <path key={lp.index} d={lp.path} fill="none"
              stroke={hoveredLink === lp.index ? "var(--burgundy)" : "var(--slate-light)"}
              strokeWidth={lp.thickness}
              strokeOpacity={hoveredLink === lp.index ? 0.8 : 0.2}
              onMouseEnter={() => setHoveredLink(lp.index)}
              onMouseLeave={() => setHoveredLink(null)}
              style={{ cursor: "pointer", transition: "stroke-opacity 0.2s" }}
            />
          ))}
          {NODES.map(node => {
            const pos = nodePositions[node.id];
            return pos ? (
              <g key={node.id}>
                <rect x={pos.x} y={pos.y} width={NODE_W} height={pos.h} fill={node.color} rx={1} />
                <text x={node.x === 3 ? pos.x + NODE_W + 6 : pos.x - 6} y={pos.y + pos.h/2 + 1}
                  textAnchor={node.x === 3 ? "start" : "end"} dominantBaseline="middle"
                  style={{ fontFamily: "'Roboto Mono'", fontSize: 10, fill: "var(--navy)", fontWeight: 500 }}>
                  {node.label}
                </text>
              </g>
            ) : null;
          })}
        </svg>
      </div>
    </section>
  );
}
