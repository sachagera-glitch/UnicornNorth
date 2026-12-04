import "dotenv/config";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const client = await pool.connect();
  const res = await client.query("SELECT company_name, hq_cma, industry, peak_valuation_cad_2025 FROM unicorns WHERE company_name = 'Super.com'");
  console.log("Super.com in DB:", res.rows);
  
  const count = await client.query("SELECT COUNT(*) as total FROM unicorns");
  console.log("Total unicorns:", count.rows[0].total);
  
  const toronto = await client.query("SELECT * FROM cma_decade_stats WHERE cma = 'Toronto' AND decade = '2020s'");
  console.log("Toronto 2020s stats:", toronto.rows);
  
  client.release();
  await pool.end();
}

main().catch(console.error);
