export interface SpecialtySector {
  id: string;
  label: string;
  color: string;
}

export const SPECIALTY_SECTORS: Record<string, SpecialtySector> = {
  ai_quantum: { id: "ai_quantum", label: "AI & Quantum", color: "#6B46C1" },
  telecom_hardware: { id: "telecom_hardware", label: "Telecom & Hardware", color: "#8B0000" },
  saas_software: { id: "saas_software", label: "Enterprise SaaS", color: "#00204E" },
  fintech_web3: { id: "fintech_web3", label: "Fintech & Web3", color: "#C9A84C" },
  ecommerce_consumer: { id: "ecommerce_consumer", label: "E-Commerce & Consumer", color: "#C41E3A" },
  health_biotech: { id: "health_biotech", label: "Health & Biotech", color: "#0F766E" },
  cyber_identity: { id: "cyber_identity", label: "Cybersecurity & ID", color: "#1E3A5F" },
  edtech: { id: "edtech", label: "EdTech", color: "#B45309" },
  cleantech_agtech: { id: "cleantech_agtech", label: "CleanTech & AgTech", color: "#15803D" },
};

/**
 * Normalizes any unicorn `industry` or radar `sectorFocus` string into one of 9 Canadian specialty sectors.
 */
export function normalizeSpecialtySector(raw: string | null | undefined): SpecialtySector {
  const s = (raw || "").trim().toLowerCase();

  if (
    s.includes("quantum") ||
    s.includes("deep-tech") ||
    /\bai\b/.test(s)
  ) {
    return SPECIALTY_SECTORS.ai_quantum;
  }

  if (
    s.includes("cyber") ||
    s.includes("identity") ||
    s.includes("trust & id")
  ) {
    // Cyber/Fintech (Verafin) stays in Cybersecurity & ID or Fintech — check fintech first?
    if (s.includes("fintech")) return SPECIALTY_SECTORS.fintech_web3;
    return SPECIALTY_SECTORS.cyber_identity;
  }

  if (
    s.includes("fintech") ||
    s.includes("finance") ||
    s.includes("bank") ||
    s.includes("web3")
  ) {
    return SPECIALTY_SECTORS.fintech_web3;
  }

  if (
    s.includes("health") ||
    s.includes("biotech") ||
    s.includes("medtech")
  ) {
    return SPECIALTY_SECTORS.health_biotech;
  }

  if (
    s.includes("clean") ||
    s.includes("agtech") ||
    s.includes("energy") ||
    s.includes("batter")
  ) {
    return SPECIALTY_SECTORS.cleantech_agtech;
  }

  if (s.includes("edtech") || s.includes("lms")) {
    return SPECIALTY_SECTORS.edtech;
  }

  if (
    s.includes("e-commerce") ||
    s.includes("furniture") ||
    s.includes("travel") ||
    s.includes("food") ||
    s.includes("logistics")
  ) {
    return SPECIALTY_SECTORS.ecommerce_consumer;
  }

  if (
    s.includes("telecom") ||
    s.includes("hardware") ||
    s.includes("semiconductor") ||
    s.includes("mobile") ||
    s.includes("broadcast") ||
    s.includes("auto tech") ||
    s.includes("defence") ||
    s.includes("space") ||
    s.includes("ndt") ||
    s.includes("iot") ||
    s.includes("telematic") ||
    s.includes("transportation")
  ) {
    return SPECIALTY_SECTORS.telecom_hardware;
  }

  return SPECIALTY_SECTORS.saas_software;
}
