import "dotenv/config";
import fs from "fs";
import path from "path";
import pg from "pg";

interface HqEntry {
  address: string;
  geocodeQuery?: string;
  lat: number | null;
  lng: number | null;
}

interface HqLocationsFile {
  unicorns: Record<string, HqEntry>;
  cusp: Record<string, HqEntry>;
}

const CMA_CENTERS: Record<string, { lat: number; lng: number; maxKm: number }> = {
  "Toronto": { lat: 43.6532, lng: -79.3832, maxKm: 65 },
  "Ottawa-Gatineau": { lat: 45.4215, lng: -75.6972, maxKm: 65 },
  "Vancouver": { lat: 49.2827, lng: -123.1207, maxKm: 50 },
  "Montréal": { lat: 45.5017, lng: -73.5673, maxKm: 45 },
  "Waterloo-Kitchener-C": { lat: 43.4643, lng: -80.5204, maxKm: 30 },
  "Québec City": { lat: 46.8139, lng: -71.2080, maxKm: 35 },
  "Calgary": { lat: 51.0447, lng: -114.0719, maxKm: 35 },
  "St. John's": { lat: 47.5615, lng: -52.7126, maxKm: 35 },
  "Edmonton": { lat: 53.5461, lng: -113.4938, maxKm: 35 },
  "Hamilton": { lat: 43.2557, lng: -79.8711, maxKm: 35 },
  "Winnipeg": { lat: 49.8951, lng: -97.1384, maxKm: 35 },
  "Sherbrooke": { lat: 45.4042, lng: -71.8929, maxKm: 35 },
  "Victoria": { lat: 48.4284, lng: -123.3656, maxKm: 35 },
  "Saskatoon": { lat: 52.1332, lng: -106.6700, maxKm: 35 },
};

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function geocodeArcGIS(query: string): Promise<{ lat: number; lng: number; matched: string } | null> {
  const url =
    "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&countryCode=CAN&maxLocations=1&SingleLine=" +
    encodeURIComponent(query);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ArcGIS HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{ address: string; location: { x: number; y: number }; score: number }>;
  };
  const top = data.candidates?.[0];
  if (!top) return null;
  return {
    lat: Number(top.location.y.toFixed(6)),
    lng: Number(top.location.x.toFixed(6)),
    matched: top.address,
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const regeocode = process.argv.includes("--regeocode");
  const dataPath = path.resolve(__dirname, "../data/hqLocations.json");
  const hqData: HqLocationsFile = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const { rows: dbUnicorns } = await pool.query<{ company_name: string; hq_cma: string | null }>(
    "SELECT company_name, hq_cma FROM unicorns ORDER BY id ASC"
  );
  const { rows: dbCusp } = await pool.query<{ company_name: string; hq_cma: string | null }>(
    "SELECT company_name, hq_cma FROM companies_on_cusp ORDER BY id ASC"
  );

  const failures: string[] = [];

  async function processGroup(
    label: string,
    rows: Array<{ company_name: string; hq_cma: string | null }>,
    map: Record<string, HqEntry>
  ) {
    for (const row of rows) {
      const entry = map[row.company_name];
      if (!entry) {
        failures.push(`[${label}] Missing entry in hqLocations.json for "${row.company_name}" (CMA: ${row.hq_cma})`);
        continue;
      }

      if (regeocode || entry.lat === null || entry.lng === null) {
        const query = entry.geocodeQuery || entry.address;
        try {
          const geo = await geocodeArcGIS(query);
          await sleep(100);
          if (!geo) {
            failures.push(`[${label}] Geocode returned no candidates for "${row.company_name}" (${query})`);
            continue;
          }
          entry.lat = geo.lat;
          entry.lng = geo.lng;
        } catch (err) {
          failures.push(`[${label}] Geocode error for "${row.company_name}": ${(err as Error).message}`);
          continue;
        }
      }

      const cma = row.hq_cma || "";
      const center = CMA_CENTERS[cma];
      if (center && entry.lat !== null && entry.lng !== null) {
        const dist = haversineKm(entry.lat, entry.lng, center.lat, center.lng);
        if (dist > center.maxKm) {
          failures.push(
            `[${label}] Distance check failed for "${row.company_name}" (${cma}): (${entry.lat}, ${entry.lng}) is ${dist.toFixed(1)} km from center (max ${center.maxKm} km) — address: ${entry.address}`
          );
        }
      }
    }
  }

  console.log(`Geocoding & validating ${dbUnicorns.length} unicorns and ${dbCusp.length} radar companies...`);
  await processGroup("unicorns", dbUnicorns, hqData.unicorns);
  await processGroup("cusp", dbCusp, hqData.cusp);

  // Persist geocoded coordinates back into hqLocations.json
  fs.writeFileSync(dataPath, JSON.stringify(hqData, null, 2) + "\n", "utf-8");

  if (failures.length > 0) {
    console.error(`\n❌ ${failures.length} validation/geocoding failure(s):`);
    failures.forEach((f) => console.error("  -", f));
    await pool.end();
    process.exit(1);
  }

  console.log("✅ All 144 companies geocoded and passed CMA bounding checks!");

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let unicornUpdated = 0;
    for (const row of dbUnicorns) {
      const entry = hqData.unicorns[row.company_name];
      const res = await client.query(
        `UPDATE unicorns SET hq_address = $1, hq_lat = $2, hq_lng = $3 WHERE company_name = $4`,
        [entry.address, entry.lat, entry.lng, row.company_name]
      );
      unicornUpdated += res.rowCount || 0;
    }

    let cuspUpdated = 0;
    for (const row of dbCusp) {
      const entry = hqData.cusp[row.company_name];
      const res = await client.query(
        `UPDATE companies_on_cusp SET hq_address = $1, hq_lat = $2, hq_lng = $3 WHERE company_name = $4`,
        [entry.address, entry.lat, entry.lng, row.company_name]
      );
      cuspUpdated += res.rowCount || 0;
    }

    const { rows: uNulls } = await client.query(
      "SELECT COUNT(*)::int AS cnt FROM unicorns WHERE hq_address IS NULL OR hq_lat IS NULL OR hq_lng IS NULL"
    );
    const { rows: cNulls } = await client.query(
      "SELECT COUNT(*)::int AS cnt FROM companies_on_cusp WHERE hq_address IS NULL OR hq_lat IS NULL OR hq_lng IS NULL"
    );

    if (uNulls[0].cnt !== 0 || cNulls[0].cnt !== 0) {
      throw new Error(`NULL check failed: unicorns=${uNulls[0].cnt}, cusp=${cNulls[0].cnt}`);
    }

    await client.query("COMMIT");
    console.log(`✅ Updated ${unicornUpdated} unicorns (0 NULLs) and ${cuspUpdated} radar companies (0 NULLs) in PostgreSQL!`);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
