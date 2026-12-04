export interface UnicornRow {
  id: number;
  companyName: string;
  foundedYear: number | null;
  companyAgeYears: number | null;
  ageBasis: string | null;
  hqCma: string | null;
  industry: string | null;
  founders: string | null;
  firstUnicornDecade: string | null;
  peakValuationCad2025: string | null;
  companyStatus: string | null;
  acquirerRegion: string | null;
  isRevenueMultiplier: boolean;
  hqAddress: string | null;
  hqLat: number | null;
  hqLng: number | null;
  logoUrl: string | null;
  lastUpdated: Date;
}

export interface CmaStatRow {
  cma: string;
  decade: string;
  unicornCount: number;
  unicornsPerMillionRes: string | null;
}

export interface CuspRow {
  id: number;
  companyName: string;
  hqCma: string | null;
  sectorFocus: string | null;
  hqAddress: string | null;
  hqLat: number | null;
  hqLng: number | null;
  logoUrl: string | null;
  identifiedDate: Date;
}

export interface CmaMetadataRow {
  cma: string;
  lens: string;
  description: string;
}
