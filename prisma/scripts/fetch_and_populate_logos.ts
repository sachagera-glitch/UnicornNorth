import "dotenv/config";
import fs from "fs";
import path from "path";
import pg from "pg";

interface LogoEntry {
  slug: string;
  domain?: string;
  wikiFile?: string;
  logoUrl: string | null;
}

interface CompanyLogosFile {
  unicorns: Record<string, LogoEntry>;
  cusp: Record<string, LogoEntry>;
}

const USER_AGENT = "UnicornNorthLogoFetcher/1.0 (https://www.unicornnorth.com)";

function detectImageExt(buf: Buffer, contentType: string | null): { ext: string; width?: number } | null {
  if (buf.length < 100) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const width = buf.length >= 24 ? buf.readUInt32BE(16) : 0;
    return { ext: "png", width };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", width: 64 };
  }
  // WEBP
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return { ext: "webp", width: 64 };
  }
  // ICO
  if (buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00) {
    return { ext: "ico", width: 32 };
  }
  // SVG
  const head = buf.subarray(0, 300).toString("utf8").trim();
  if (head.includes("<svg") || (contentType && contentType.includes("svg"))) {
    return { ext: "svg", width: 128 };
  }
  return null;
}

async function fetchWikiLogo(wikiFile: string): Promise<{ buf: Buffer; ext: string } | null> {
  const apiUrl =
    "https://en.wikipedia.org/w/api.php?action=query&titles=" +
    encodeURIComponent(wikiFile) +
    "&prop=imageinfo&iiprop=url&iiurlwidth=256&format=json";
  const res = await fetch(apiUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    query?: { pages?: Record<string, { imageinfo?: Array<{ thumburl?: string; url?: string }> }> };
  };
  const page = Object.values(data.query?.pages || {})[0];
  const imgUrl = page?.imageinfo?.[0]?.thumburl || page?.imageinfo?.[0]?.url;
  if (!imgUrl) return null;

  const imgRes = await fetch(imgUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!imgRes.ok) return null;
  const buf = Buffer.from(await imgRes.arrayBuffer());
  const detected = detectImageExt(buf, imgRes.headers.get("content-type"));
  if (!detected) return null;
  return { buf, ext: detected.ext };
}

async function fetchDomainLogo(domain: string): Promise<{ buf: Buffer; ext: string } | null> {
  // 1. Google high-res FaviconV2 (returns 404 for nonexistent domains instead of a fake globe)
  const gstaticUrl = `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent("https://" + domain)}&size=128`;
  try {
    const res = await fetch(gstaticUrl, { headers: { "User-Agent": USER_AGENT } });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      const detected = detectImageExt(buf, res.headers.get("content-type"));
      if (detected && (detected.width ?? 64) >= 24 && buf.length >= 250) {
        return { buf, ext: detected.ext };
      }
    }
  } catch {
    // try fallback
  }

  // 2. Fallback: DuckDuckGo ip3 icon
  try {
    const ddgUrl = `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;
    const res = await fetch(ddgUrl, { headers: { "User-Agent": USER_AGENT } });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      const detected = detectImageExt(buf, res.headers.get("content-type"));
      if (detected && buf.length >= 400) {
        return { buf, ext: detected.ext };
      }
    }
  } catch {
    // ignore
  }

  return null;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const refetch = process.argv.includes("--refetch");
  const dataPath = path.resolve(__dirname, "../data/companyLogos.json");
  const publicLogosDir = path.resolve(__dirname, "../../public/logos");
  fs.mkdirSync(publicLogosDir, { recursive: true });

  const logoData: CompanyLogosFile = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  let fetchedCount = 0;
  const missed: string[] = [];

  async function processGroup(groupName: string, map: Record<string, LogoEntry>) {
    for (const [companyName, entry] of Object.entries(map)) {
      // Reuse existing file on disk unless --refetch
      if (!refetch && entry.logoUrl) {
        const diskPath = path.resolve(__dirname, "../../public", entry.logoUrl.replace(/^\//, ""));
        if (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 100) {
          fetchedCount++;
          continue;
        }
      }

      let result: { buf: Buffer; ext: string } | null = null;
      if (entry.wikiFile) {
        result = await fetchWikiLogo(entry.wikiFile);
        await sleep(80);
      }
      if (!result && entry.domain) {
        result = await fetchDomainLogo(entry.domain);
        await sleep(60);
      }

      if (result) {
        const filename = `${entry.slug}.${result.ext}`;
        fs.writeFileSync(path.join(publicLogosDir, filename), result.buf);
        entry.logoUrl = `/logos/${filename}`;
        fetchedCount++;
      } else {
        entry.logoUrl = null;
        missed.push(`[${groupName}] ${companyName} (domain: ${entry.domain || "none"}, wiki: ${entry.wikiFile || "none"})`);
      }
    }
  }

  console.log("Fetching company logos into public/logos/...");
  await processGroup("unicorns", logoData.unicorns);
  await processGroup("cusp", logoData.cusp);

  fs.writeFileSync(dataPath, JSON.stringify(logoData, null, 2) + "\n", "utf-8");

  const total = Object.keys(logoData.unicorns).length + Object.keys(logoData.cusp).length;
  console.log(`✅ Resolved ${fetchedCount}/${total} company logos.`);
  if (missed.length > 0) {
    console.log(`ℹ️ ${missed.length} companies will use monogram fallback:`);
    missed.forEach((m) => console.log("  -", m));
  }

  // Update PostgreSQL
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let uUpdated = 0;
    for (const [companyName, entry] of Object.entries(logoData.unicorns)) {
      const res = await client.query(
        `UPDATE unicorns SET logo_url = $1 WHERE company_name = $2`,
        [entry.logoUrl, companyName]
      );
      uUpdated += res.rowCount || 0;
    }
    let cUpdated = 0;
    for (const [companyName, entry] of Object.entries(logoData.cusp)) {
      const res = await client.query(
        `UPDATE companies_on_cusp SET logo_url = $1 WHERE company_name = $2`,
        [entry.logoUrl, companyName]
      );
      cUpdated += res.rowCount || 0;
    }
    await client.query("COMMIT");
    console.log(`✅ Updated logo_url in PostgreSQL: ${uUpdated} unicorns, ${cUpdated} radar companies.`);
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
