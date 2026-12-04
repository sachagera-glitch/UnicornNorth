import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ClientPage from "../ClientPage";
import { Unicorn, CmaDecadeStat } from "@prisma/client";

export const metadata: Metadata = {
  title: "BlackBerry Compounding Effect | UnicornNorth",
  description:
    "Explore the BlackBerry (RIM) Compounding Effect: mapping 29 alumni-founded startups, venture funds, and world-class research institutes seeded by Waterloo's mobile pioneer.",
  openGraph: {
    title: "BlackBerry Compounding Effect | UnicornNorth",
    description:
      "Explore the BlackBerry (RIM) Compounding Effect: mapping 29 alumni-founded startups, venture funds, and world-class research institutes seeded by Waterloo's mobile pioneer.",
    url: "https://www.unicornnorth.com/blackberry-compounding",
    siteName: "UnicornNorth",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BlackBerry Compounding Effect",
      },
    ],
    locale: "en_CA",
    type: "website",
  },
  alternates: {
    canonical: "https://www.unicornnorth.com/blackberry-compounding",
  },
};

export default async function BlackBerryCompoundingPage() {
  const unicorns = await prisma.unicorn.findMany({
    orderBy: { peakValuationCad2025: "desc" },
  });

  const cmaStats = await prisma.cmaDecadeStat.findMany();
  const onCusp = await prisma.companyOnCusp.findMany();
  const cmaMetadata = await prisma.cmaMetadata.findMany();

  // Serialize Decimal to string for client components
  const serializedUnicorns = unicorns.map((u: Unicorn) => ({
    ...u,
    peakValuationCad2025: u.peakValuationCad2025?.toString() || null,
  }));

  const serializedCmaStats = cmaStats.map((s: CmaDecadeStat) => ({
    ...s,
    unicornsPerMillionRes: s.unicornsPerMillionRes?.toString() || null,
  }));

  return (
    <ClientPage
      unicorns={serializedUnicorns}
      cmaStats={serializedCmaStats}
      onCusp={onCusp}
      cmaMetadata={cmaMetadata}
      initialTab="lineage"
      initialRootKey="blackberry"
    />
  );
}
