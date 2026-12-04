const pg = require('pg');
require('dotenv').config({path: '.env.local'});
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});
pool.query("SELECT company_name, industry FROM unicorns WHERE company_name = 'CoolIT Systems'")
  .then(r => { console.log(r.rows); pool.end(); });
