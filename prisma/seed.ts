import "dotenv/config";
import fs from "fs";
import path from "path";
import pg from "pg";

interface HqLocationEntry {
  address: string;
  lat: number | null;
  lng: number | null;
}

interface HqLocationsFile {
  unicorns: Record<string, HqLocationEntry>;
  cusp: Record<string, HqLocationEntry>;
}

const hqLocationsPath = path.resolve(__dirname, "data/hqLocations.json");
const hqLocations: HqLocationsFile = fs.existsSync(hqLocationsPath)
  ? JSON.parse(fs.readFileSync(hqLocationsPath, "utf-8"))
  : { unicorns: {}, cusp: {} };

interface LogoLocationEntry {
  logoUrl: string | null;
}
interface CompanyLogosFile {
  unicorns: Record<string, LogoLocationEntry>;
  cusp: Record<string, LogoLocationEntry>;
}
const companyLogosPath = path.resolve(__dirname, "data/companyLogos.json");
const companyLogos: CompanyLogosFile = fs.existsSync(companyLogosPath)
  ? JSON.parse(fs.readFileSync(companyLogosPath, "utf-8"))
  : { unicorns: {}, cusp: {} };

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const client = await pool.connect();
  console.log("🦄 Seeding refreshed UnicornNorth database...");

  try {
    await client.query("BEGIN");

    // Clear existing data
    await client.query("DELETE FROM cma_metadata");
    await client.query("DELETE FROM companies_on_cusp");
    await client.query("DELETE FROM cma_decade_stats");
    await client.query("DELETE FROM unicorns");

    // ── Unicorns (123 companies) ──────────────
    const unicorns = [
      ["Nortel / BNR", 1895, 114, "Capped at 2009: Filed Ch. 11 / CCAA bankruptcy in 2009", "Ottawa-Gatineau", "Telecom", 'N/A', "1990s", 789.35, "Defunct", false, null],
      ["JDS Uniphase (JDSU)", 1981, 34, "Capped at 2015: Split into Lumentum & Viavi 2015; JDSU name retired", "Ottawa-Gatineau", "Telecom", 'Jozef Straus; Kevin Kalkhoven', "1990s", 302.96, "Acquired", false, 'US'],
      ["Shopify", 2006, 20, "Active: age uses current year (2026)", "Ottawa-Gatineau", "E-commerce", 'Tobias Lütke, Daniel Weinand, Scott Lake', "2010s", 308.10, "Public", false, null],
      ["BlackBerry (RIM)", 1984, 42, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Mobile", 'Mike Lazaridis, Douglas Fregin', "1990s", 133.51, "Public", false, null],
      ["Constellation Software", 1995, 31, "Active: age uses current year (2026)", "Toronto", "Software", 'Mark Leonard', "2010s", 115.02, "Public", false, null],
      ["Celestica", 1994, 32, "Active: age uses current year (2026)", "Toronto", "Hardware", 'Eugene Polistuk', "1990s", 75.36, "Public", false, null],
      ["CGI Inc.", 1976, 50, "Active: age uses current year (2026)", "Montréal", "IT Consulting", 'Serge Godin, André Imbeau', "1990s", 38.51, "Public", false, null],
      ["360networks", 1998, 13, "Capped at 2011: Final US operations sold to Zayo Dec 2011", "Vancouver", "Telecom", 'Greg Maffei, Ledcor Group', "1990s", 36.97, "Defunct", false, null],
      ["Digital Equipment (Canada)", 1963, 35, "Capped at 1998: Acquired by Compaq 1998; brand absorbed", "Ottawa-Gatineau", "Hardware", 'Ken Olsen (US parent)', "1990s", 25.67, "Acquired", false, 'US'],
      ["Newbridge Networks", 1986, 14, "Capped at 2000: Acquired by Alcatel 2000; brand absorbed", "Ottawa-Gatineau", "Telecom", 'Terry Matthews', "1990s", 22.39, "Acquired", false, 'European'],
      ["Lightspeed Commerce", 2005, 21, "Active: age uses current year (2026)", "Montréal", "POS Software", 'Dax Dasilva', "2010s", 21.57, "Public", false, null],
      ["Nuvei", 2003, 23, "Active: age uses current year (2026)", "Montréal", "Fintech", 'Philip Fayer', "2020s", 21.57, "Private (Advent)", false, null],
      ["OpenText", 1991, 35, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Software", 'Tim Bray, Gaston Gonnet', "2000s", 18.49, "Public", false, null],
      ["AbCellera Biologics", 2012, 14, "Active: age uses current year (2026)", "Vancouver", "Biotech", 'Carl Hansen', "2020s", 16.12, "Public", false, null],
      ["Xanadu", 2016, 10, "Active: age uses current year (2026)", "Toronto", "Quantum", 'Christian Weedbrook', "2020s", 13.30, "Public", false, null],
      ["ATI Technologies", 1985, 25, "Capped at 2010: ATI brand officially retired Aug 2010 (AMD acquired 2006)", "Toronto", "Semiconductors", 'Lee Ka Lau et al.', "1990s", 12.94, "Acquired", false, 'US'],
      ["Hut 8 Corp", 2017, 9, "Active: age uses current year (2026)", "Toronto", "Web3", 'Marc van der Chijs', "2020s", 21.03, "Public", false, null],
      ["Dapper Labs", 2018, 8, "Active: age uses current year (2026)", "Vancouver", "Web3", 'Roham Gharegozlou et al.', "2020s", 11.50, "Private", false, null],
      ["Cognos", 1969, 39, "Capped at 2008: Acquired by IBM 2008; rebranded IBM Cognos", "Ottawa-Gatineau", "BI Software", 'Michael Potter, Alan Guedes', "1990s", 10.99, "Acquired", false, 'US'],
      ["Telesat", 1969, 57, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Telecom", 'Govt. of Canada (privatized)', "2000s", 4.83, "Public", false, null],
      ["1Password", 2005, 21, "Active: age uses current year (2026)", "Toronto", "Cybersecurity", 'Dave Teare, Roustem Karimov', "2020s", 10.58, "Private", false, null],
      ["Telus International (TIXT)", 2005, 20, "Capped at 2025: Taken private by TELUS Oct 2025", "Vancouver", "Telecom", 'Darren Entwistle (Telus)', "2020s", 10.27, "Acquired", false, 'Canadian'],
      ["Cohere", 2019, 7, "Active: age uses current year (2026)", "Toronto", "AI", 'Aidan Gomez, Ivan Zhang, Nick Frosst', "2020s", 35.70, "Private", false, null],
      ["Hopper", 2007, 19, "Active: age uses current year (2026)", "Montréal", "Travel Tech", 'Frederic Lalonde', "2020s", 7.60, "Private", false, null],
      ["MDS Nordion", 1946, 64, "Acquired by Sterigenics (now Sotera Health) 2014", "Ottawa-Gatineau", "Health", "n/a", "2000s", 8.22, "Acquired", false, "US"],
      ["Kinaxis", 1984, 42, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Supply Chain", 'Duncan Klett, Bob Ashe', "2010s", 6.98, "Public", false, null],
      ["Corel (Alludo)", 1985, 41, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Software", 'Michael Cowpland', "1990s", 6.78, "Private", false, null],
      ["PointClickCare", 2000, 26, "Active: age uses current year (2026)", "Toronto", "Healthtech", 'Mike Oldfield, Dave Friesen', "2020s", 6.06, "Private", false, null],
      ["Lumonics", 1970, 36, "Merged with General Scanning 1999; original operations wound down 2002-2006", "Ottawa-Gatineau", "Telecom", "Alan Buchanan, Gordon Mauchel, Allan Crawford", "2000s", 5.14, "Acquired", false, "US"],
      ["Wealthsimple", 2014, 12, "Active: age uses current year (2026)", "Toronto", "Fintech", 'Michael Katchen', "2020s", 13.80, "Private", false, null],
      ["SSENSE", 2003, 23, "Active: age uses current year (2026)", "Montréal", "E-commerce", 'Rami, Bassel, Firas Atallah', "2020s", 5.14, "Creditor Protection", false, null],
      ["Geotab", 2000, 26, "Active: age uses current year (2026)", "Toronto", "Telematics", 'Neil Cawse', "2020s", 5.14, "Self-Funded", false, null],
      ["EXFO", 1985, 41, "Active: age uses current year (2026)", "Québec City", "Telecom", 'Germain Lamonde', "2020s", 4.93, "Private (Lamonde)", false, null],
      ["LayerZero Labs", 2021, 5, "Active: age uses current year (2026)", "Vancouver", "Web3", 'Bryan Pellegrino et al.', "2020s", 4.62, "Private", false, null],
      ["Blockstream", 2014, 12, "Active: age uses current year (2026)", "Montréal", "Web3", 'Adam Back et al.', "2020s", 4.62, "Private", false, null],
      ["Clio", 2008, 18, "Active: age uses current year (2026)", "Vancouver", "Legal Tech", 'Jack Newton, Rian Gauvreau', "2020s", 4.42, "Private", false, null],
      ["Waabi", 2021, 5, "Active: age uses current year (2026)", "Toronto", "AI", 'Raquel Urtasun', "2020s", 4.31, "Private", false, null],
      ["Verafin", 2003, 18, "Capped at 2021: Acquired by Nasdaq Feb 2021; rebranded Nasdaq Verafin", "St. John's", "Cyber/Fintech", 'Jamie King, Raymond Pretty', "2020s", 4.21, "Acquired", false, 'US'],
      ["ApplyBoard", 2015, 11, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Edtech", 'Martin, Meti & Massi Basiri', "2020s", 4.11, "Private", false, null],
      ["MDA Space", 1969, 57, "Active: age uses current year (2026)", "Toronto", "Hardware", 'John S. MacDonald', "2020s", 9.43, "Public", false, null],
      ["Tenstorrent", 2016, 10, "Active: age uses current year (2026)", "Toronto", "AI", 'Ljubisa Bajic', "2020s", 8.80, "Private", false, null],
      ["Mitel", 1973, 53, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Telecom", 'Terry Matthews, Michael Cowpland', "1980s", 5.65, "Private (post-Ch. 11)", false, null],
      ["Entrust", 1996, 30, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Cybersecurity", 'Nortel spin-off', "2000s", 3.80, "Acquired", false, 'US'],
      ["Fullscript", 2011, 15, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Digital Health", 'Kyle Braatz, Brad Dyment, Chris Wise', "2020s", 6.0, "Private", false, null],
      ["StackAdapt", 2013, 13, "Active: age uses current year (2026)", "Toronto", "E-commerce", 'Vitaly Pecherskiy et al.', "2020s", 3.80, "Private", false, null],
      ["N-able", 2000, 26, "Active: age uses current year (2026)", "Ottawa-Gatineau", "IT Software", 'SolarWinds spin-off', "2020s", 3.18, "Public", false, null],
      ["Docebo", 2005, 21, "Active: age uses current year (2026)", "Toronto", "Edtech/LMS", 'Claudio Erba', "2020s", 3.08, "Public", false, null],
      ["Caseware", 1988, 38, "Active: age uses current year (2026)", "Toronto", "Audit/Tax", 'David Bray', "2020s", 3.08, "PE-Owned", false, null],
      ["Meropost", 2011, 15, "Active: age uses current year (2026)", "Toronto", "SaaS", 'Ross Andrew Fler', "2020s", 3.08, "Private", false, null],
      ["Valsoft Corp", 2015, 11, "Active: age uses current year (2026)", "Montréal", "Vertical SaaS", 'Sam Youssef', "2020s", 2.98, "Private", false, null],
      ["Plusgrade", 2009, 17, "Active: age uses current year (2026)", "Montréal", "Ancillary Rev", 'Ken Harris', "2020s", 2.98, "Private", false, null],
      ["Clearco", 2015, 11, "Active: age uses current year (2026)", "Toronto", "Fintech", 'Andrew D’Souza, Michele Romanow', "2020s", 2.98, "Private (Restructured)", false, null],
      ["SHL Systemhouse", 1974, 21, "Capped at 1995: Acquired by MCI 1995; renamed MCI Systemhouse", "Ottawa-Gatineau", "IT Services", 'Rod Bryden', "1990s", 2.77, "Acquired", false, 'US'],
      ["Dye & Durham", 1874, 152, "Active: age uses current year (2026)", "Toronto", "Legal Tech SaaS", "Shirley Dye and Sydney Durham", "2020s", 2.77, "Public", false, null],
      ["Article", 2013, 13, "Active: age uses current year (2026)", "Vancouver", "D2C Furniture", 'Aamir Baig, Andy Prochazka', "2020s", 2.57, "Private", false, null],
      ["FGF Brands", 2004, 22, "Active: age uses current year (2026)", "Toronto", "Food Tech", 'Anthony Guido', "2020s", 2.36, "Private", false, null],
      ["Tailscale", 2019, 7, "Active: age uses current year (2026)", "Toronto", "Cybersecurity", 'Avery Pennarun et al.', "2020s", 2.26, "Private", false, null],
      ["Ross Video", 1974, 52, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Broadcast", 'John Ross', "2020s", 2.26, "Self-Funded", false, null],
      ["Trulioo", 2011, 15, "Active: age uses current year (2026)", "Vancouver", "Identity", 'Stephen Ufford, Tanis Jorge', "2020s", 2.16, "Private", false, null],
      ["WiLAN", 1992, 34, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Telecom/IP", 'Michel Guité', "2000s", 2.16, "Public", false, null],
      ["Cority", 1985, 41, "Active: age uses current year (2026)", "Toronto", "EHSQ", 'Mark Wallace', "2020s", 2.05, "PE-Owned", false, null],
      ["Global Relay", 1999, 27, "Active: age uses current year (2026)", "Vancouver", "Compliance", 'Warren Roy', "2020s", 2.05, "Self-Funded", false, null],
      ["Jobber", 2011, 15, "Active: age uses current year (2026)", "Edmonton", "Home Services", 'Sam Pillar, Forrest Rzenznick', "2020s", 2.05, "Private", false, null],
      ["Nexii", 2019, 5, "Capped at 2024: Filed bankruptcy Jan 2024 (assets later sold)", "Vancouver", "Cleantech", 'Stephen Sidwell', "2020s", 2.05, "Defunct/Acquired", false, 'Canadian'],
      ["Paper Education", 2014, 12, "Active: age uses current year (2026)", "Montréal", "Edtech", 'Philip Cutler', "2020s", 2.05, "Private (restructured)", false, null],
      ["Converge Technology Solutions", 2017, 8, "Capped at 2025: Acquired by H.I.G. Capital Apr 2025; merged into Pellera Technologies", "Toronto", "IT Services", 'Shaun Maine', "2020s", 2.05, "Acquired", false, 'US'],
      ["Magnet Forensics", 2011, 15, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Cybersecurity", 'Jad Saliba, Adam Belsher', "2020s", 1.95, "Acquired", false, 'US'],
      ["Assent", 2010, 16, "Active: age uses current year (2026)", "Ottawa-Gatineau", "SaaS", 'Matt Whitteker, Jonathan Hughes, Rob Imbeault, Andrew Waitman', "2020s", 1.85, "Private", false, null],
      ["Jane Software", 2012, 14, "Active: age uses current year (2026)", "Vancouver", "Healthtech", 'Trevor Johnston, Alison Taylor', "2020s", 1.85, "Private", false, null],
      ["Zarlink", 2001, 10, "Capped at 2011: Acquired by Microsemi 2011; Zarlink name absorbed", "Ottawa-Gatineau", "Semiconductors", 'David Smith', "1990s", 1.85, "Acquired", false, 'US'],
      ["Thinkific", 2012, 14, "Active: age uses current year (2026)", "Vancouver", "Edtech", 'Greg Smith, Matt Smith', "2020s", 1.85, "Public", false, null],
      ["Ada", 2016, 10, "Active: age uses current year (2026)", "Toronto", "AI", 'Mike Murchison, David Baxter', "2020s", 1.75, "Private", false, null],
      ["Fulcrum (Hummingbird)", 1983, 23, "Capped at 2006: Hummingbird acquired by OpenText 2006; products rebranded", "Ottawa-Gatineau", "Software", 'Fred Hooper', "1990s", 1.54, "Acquired", false, 'Canadian'],
      ["eSentire", 2001, 25, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Cybersecurity", 'Eldon Sprickerhoff', "2020s", 1.54, "Private", false, null],
      ["Hootsuite", 2008, 18, "Active: age uses current year (2026)", "Vancouver", "Martech", 'Ryan Holmes', "2010s", 1.54, "Private", false, null],
      ["Kik", 2009, 10, "Capped at 2019: Kik Interactive sold messenger to MediaLab Oct 2019", "Waterloo-Kitchener-C", "Social/Web3", 'Ted Livingston', "2010s", 1.54, "Defunct/Acquired US", false, 'US'],
      ["Prophix", 1987, 39, "Active: age uses current year (2026)", "Toronto", "Finance SaaS", 'John Catte, Paul Cainey', "2020s", 1.54, "PE-Owned", false, null],
      ["BlueCat Networks", 2001, 25, "Active: age uses current year (2026)", "Toronto", "DDI SaaS", 'Michael Hyatt, Richard Hyatt', "2020s", 1.54, "PE-Owned", false, null],
      ["SOTI", 1995, 31, "Active: age uses current year (2026)", "Toronto", "Mobility", 'Carl Rodrigues', "2020s", 1.54, "PE-Owned", false, null],
      ["Semios", 2010, 16, "Active: age uses current year (2026)", "Vancouver", "Agtech", 'Michael Gilbert', "2020s", 1.44, "Private", false, null],
      ["Svante", 2007, 19, "Active: age uses current year (2026)", "Vancouver", "Cleantech", 'Claude Letourneau', "2020s", 1.44, "Private", false, null],
      ["Visier", 2010, 16, "Active: age uses current year (2026)", "Vancouver", "HR Tech", 'Ryan Wong, John Schwarz', "2020s", 1.44, "Private", false, null],
      ["FreshBooks", 2003, 23, "Active: age uses current year (2026)", "Toronto", "SaaS", 'Mike McDerment', "2020s", 1.44, "Private", false, null],
      ["Benevity", 2008, 18, "Active: age uses current year (2026)", "Calgary", "SaaS", 'Bryan de Lottinville', "2020s", 1.44, "Private", false, null],
      ["Axelar", 2020, 6, "Active: age uses current year (2026)", "Toronto", "Web3", 'Sergey Gorbunov, Georgios Vlachos', "2020s", 1.44, "Private", false, null],
      ["Neo Financial", 2019, 7, "Active: age uses current year (2026)", "Calgary", "Fintech", 'Andrew Chau, Jeff Adamson, Kris Read, Chris Simair', "2020s", 1.44, "Private", false, null],
      ["Coveo", 2005, 21, "Active: age uses current year (2026)", "Québec City", "AI", 'Laurent Simoneau, Richard Tessier', "2010s", 1.44, "Public", false, null],
      ["Vena Solutions", 2011, 15, "Active: age uses current year (2026)", "Toronto", "Finance SaaS", 'Don Picard, Rishi Grover', "2020s", 1.44, "Private", false, null],
      ["Vention", 2016, 10, "Active: age uses current year (2026)", "Montréal", "Industrial AI", 'Etienne Lacroix, Max Windisch', "2020s", 1.44, "Private", false, null],
      ["Koho Financial", 2014, 12, "Active: age uses current year (2026)", "Vancouver", "Challenger Bank", 'Daniel Eberhard', "2020s", 1.34, "Private", false, null],
      ["Dragonwave", 2000, 17, "Capped at 2017: Filed bankruptcy 2017; assets sold, brand defunct", "Ottawa-Gatineau", "Telecom", 'Jean-Paul Baric', "2000s", 1.23, "Acquired", false, 'European'],
      ["GaN Systems", 2008, 15, "Capped at 2023: Acquired by Infineon Oct 2023; fully integrated", "Ottawa-Gatineau", "Semiconductors", 'Girvan Patterson, John Roberts', "2020s", 1.13, "Acquired", false, 'European'],
      ["League", 2014, 12, "Active: age uses current year (2026)", "Toronto", "Healthtech", 'Mike Serbinis', "2020s", 1.23, "Private", false, null],
      ["WELL Health", 2010, 16, "Active: age uses current year (2026)", "Vancouver", "Healthtech", 'Hamed Shahbazi', "2020s", 1.71, "Public", false, null],
      ["Prodigy Education", 2011, 15, "Active: age uses current year (2026)", "Hamilton", "Edtech", 'Rohan Mahimker, Alex Peters', "2020s", 1.13, "Private", false, null],
      ["TouchBistro", 2010, 16, "Active: age uses current year (2026)", "Toronto", "POS Software", 'Alex Barrotti', "2020s", 1.13, "Private", false, null],
      ["GeoComply", 2011, 15, "Active: age uses current year (2026)", "Vancouver", "Cybersecurity", 'Anna Googina, David Spooner', "2020s", 1.03, "Private", false, null],
      ["Figment", 2018, 8, "Active: age uses current year (2026)", "Toronto", "Web3", 'Lorien Gabel et al.', "2020s", 1.03, "Private", false, null],
      ["LeddarTech", 2007, 18, "Capped at 2025: Filed BIA bankruptcy Jun 2025", "Québec City", "Auto Tech", 'Yvon Provençal', "2020s", 1.03, "Defunct", false, null],
      ["Banyon Software", 2016, 10, "Active: age uses current year (2026)", "Toronto", "Vertical SaaS", 'David Fajardo', "2020s", 1.03, "HoldCo", false, null],
      ["Farmers Edge", 2005, 21, "Active: age uses current year (2026)", "Winnipeg", "AgTech", 'Wade Barnes', "2020s", 1.03, "Delisted", false, null],
      ["Copperleaf Technologies", 2000, 24, "Capped at 2024: Acquired by IFS Aug 2024; de-listed and absorbed", "Vancouver", "Enterprise SW", 'Judi Hess', "2020s", 1.03, "Acquired (IFS)", false, 'European'],
      ["Nord Quantique", 2020, 6, "Active: age uses current year (2026)", "Sherbrooke", "Quantum", 'Julien Camirand Lemyre; Philippe St-Jean', "2020s", 1.96, "Private", false, null],
      ["Photonic", 2016, 10, "Active: age uses current year (2026)", "Vancouver", "Quantum", 'Stephanie Simmons; Michael Thewalt', "2020s", 2.70, "Private", false, null],
      ["Turbopuffer", 2023, 3, "Active: age uses current year (2026)", "Ottawa-Gatineau", "AI", "Simon Hørup Eskildsen; Justine Li", "2020s", 2.0, "Private", false, null],
      ["Beacon Software", 2024, 2, "Active: age uses current year (2026)", "Toronto", "AI Rollup", 'Nilam Ganenthiran, Divya Gupta', "2020s", 2.40, "Private", false, null],
      ["Nesto", 2018, 8, "Active: age uses current year (2026)", "Montréal", "Fintech", 'Malik Yacout et al.', "2020s", 1.47, "Private", false, null],
      ["Calian Group", 1982, 44, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Defence/Space", 'Larry O\'Brien', "2020s", 1.10, "Public", false, null],
      ["Ranovus", 2012, 14, "Active: age uses current year (2026)", "Ottawa-Gatineau", "Semiconductors", "Hamid Arabzadeh, Saeid Aramideh", "2020s", 2.12, "Private", false, null],
      ["Eddyfi Technologies", 2009, 17, "Capped at 2026: Acquired", "Québec City", "NDT/Inspection", "Martin Thériault", "2020s", 2.0, "Acquired", false, "US"],
      ["UniUni", 2018, 8, "Active: age uses current year (2026)", "Vancouver", "Logistics", "Leo Li", "2020s", 1.40, "Private", false, null],
      ["Super.com", 2016, 10, "Active: age uses current year (2026)", "Toronto", "Fintech", "Hussein Fazal, Henry Shi", "2020s", 1.70, "Private", false, null],
      ["CoolIT Systems", 2001, 25, "Capped at 2026: Acquired by Ecolab for US$4.75B; announced Mar 2026, closed Q3 2026", "Calgary", "Hardware", "Geoff Lyon (CEO/CTO from 2005); founded by Calgary gaming enthusiasts", "2020s", 6.50, "Acquired", false, "US"],
      ["Miovision", 2005, 21, "Active: age uses current year (2026)", "Waterloo-Kitchener-C", "Transportation Technology", "Kurtis McBride, Tony Brijpaul, Kevin Madill", "2020s", 1.06, "Private", false, null],
      ["Solink", 2009, 17, "Active: age uses current year (2026)", "Ottawa-Gatineau", "AI", "Mike Matta", "2020s", 1.0, "Private", false, null],
      ["Clarity (formerly Hiive)", 2021, 5, "Active: age uses current year (2026)", "Vancouver", "Fintech", "Sim Desai", "2020s", 1.17, "Private", false, null],
      ["Propel Holdings", 2011, 15, "Active: age uses current year (2026)", "Toronto", "Fintech", "Clive Kinross", "2020s", 1.68, "Public", false, null],
      ["Hostaway", 2015, 11, "Active: age uses current year (2026)", "Toronto", "Travel Tech", "Marcus Räder", "2020s", 1.30, "Private", false, null],
      ["Blue J", 2015, 11, "Active: age uses current year (2026)", "Toronto", "AI", "Benjamin Alarie, Anthony Niblett, Albert Yoon, Brett Janssen", "2020s", 1.0, "Private", false, null],
      ["Taalas", 2023, 3, "Capped at 2026: Acquired by AMD for US$2.9B; announced Aug 2026, closed Nov 2026", "Toronto", "AI Hardware", "Ljubisa Bajic, Drago Ignjatovic, Lejla Bajic", "2020s", 4.10, "Acquired", false, "US"],
      ["Kepler Communications", 2015, 11, "Active: age uses current year (2026)", "Toronto", "Space Tech", "Mina Mitry, Wen Cheng Chong, Mark Michael, Jeffrey Osborne", "2020s", 1.40, "Private", false, null],
      ["Clutch", 2016, 10, "Active: age uses current year (2026)", "Toronto", "E-commerce", "Stephen Seibel, Andrew Dolinski, Chris Dolinski", "2020s", 1.24, "Private", false, null],
      ["AlayaCare", 2014, 12, "Active: age uses current year (2026)", "Montréal", "Healthtech", "Adrian Schauer, Brady Murphy, Neil Grunberg", "2020s", 1.35, "Private", false, null],
    ];

    for (const u of unicorns) {
      const name = u[0] as string;
      const foundedYear = u[1] as number;
      const age = u[2] as number;
      const ageBasis = u[3] as string;
      const hq = u[4] as string;
      const industry = u[5] as string;
      const founders = u[6] as string;
      const decade = u[7] as string;
      const peak = u[8] as number;
      const status = u[9] as string;
      const multi = u[10] as boolean;
      const region = u[11] as string | null;
      
      const hqLoc = hqLocations.unicorns[name];
      const logoEntry = companyLogos.unicorns[name];
      await client.query(
        `INSERT INTO unicorns (company_name, founded_year, company_age_years, age_basis, hq_cma, industry, founders, first_unicorn_decade, peak_valuation_cad_2025, company_status, is_revenue_multiplier, acquirer_region, hq_address, hq_lat, hq_lng, logo_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [name, foundedYear, age, ageBasis, hq, industry, founders, decade, peak, status, multi, region, hqLoc?.address ?? null, hqLoc?.lat ?? null, hqLoc?.lng ?? null, logoEntry?.logoUrl ?? null]
      );
    }
    console.log(`✅ Seeded ${unicorns.length} unicorns`);

    // ── CMA Decade Stats ───────────────────────────────────────────────
    // Using 2020s as the primary decade for intensity visualization
    const cmaStats = [
      // Ottawa-Gatineau
      ["Ottawa-Gatineau", "1990s", 10, 12.50],
      ["Ottawa-Gatineau", "2000s", 14, 14.00],
      ["Ottawa-Gatineau", "2010s", 15, 12.50],
      ["Ottawa-Gatineau", "2020s", 25, 16.80],

      // Toronto
      ["Toronto", "1990s", 2, 0.50],
      ["Toronto", "2000s", 2, 0.40],
      ["Toronto", "2010s", 3, 0.55],
      ["Toronto", "2020s", 41, 6.61],

      // Vancouver
      ["Vancouver", "1990s", 1, 0.63],
      ["Vancouver", "2000s", 1, 0.50],
      ["Vancouver", "2010s", 2, 0.87],
      ["Vancouver", "2020s", 23, 8.70],

      // Waterloo-Kitchener-C
      ["Waterloo-Kitchener-C", "1990s", 1, 2.85],
      ["Waterloo-Kitchener-C", "2000s", 2, 4.76],
      ["Waterloo-Kitchener-C", "2010s", 4, 8.33],
      ["Waterloo-Kitchener-C", "2020s", 7, 12.15],

      // Montréal
      ["Montréal", "1990s", 1, 0.31],
      ["Montréal", "2000s", 1, 0.28],
      ["Montréal", "2010s", 2, 0.51],
      ["Montréal", "2020s", 12, 2.80],

      // St. John's
      ["St. John's", "2020s", 1, 4.69],

      // Others (placeholders for 2020s)
      ["Calgary", "2020s", 3, 2.02],
      ["Québec City", "2020s", 3, 3.57],
      ["Edmonton", "2020s", 1, 0.71],
      ["Hamilton", "2020s", 1, 1.27],
      ["Winnipeg", "2020s", 1, 1.20],
      ["Sherbrooke", "2020s", 1, 2.10],
    ];

    for (const s of cmaStats) {
      await client.query(
        `INSERT INTO cma_decade_stats (cma, decade, unicorn_count, unicorns_per_million_res)
         VALUES ($1, $2, $3, $4)`,
        s
      );
    }
    console.log(`✅ Seeded ${cmaStats.length} CMA decade stats`);

    // ── Companies On The Cusp (Preserving or placeholder) ──────────────
    const onCusp = [
      ["Solace", "Ottawa-Gatineau", "Deep-Tech"],
      ["Mindbridge.ai", "Ottawa-Gatineau", "Deep-Tech"],
      ["Dominion Dynamics", "Ottawa-Gatineau", "Defence Technology"],
      ["Field Effect Software", "Ottawa-Gatineau", "Cybersecurity"],

      ["Subterra", "Toronto", "CleanTech"],
      ["Salt XC", "Toronto", "MarTech"],

      ["Ecopia AI", "Toronto", "AI"],
      ["Float Financial", "Toronto", "Fintech (business banking / spend management)"],
      ["Klue", "Vancouver", "SaaS"],
      ["Vendasta", "Saskatoon", "SaaS"],
      ["Vidyard", "Waterloo-Kitchener-C", "MarTech"],
      ["Certn", "Victoria", "Trust & ID"],
      ["Kardium", "Vancouver", "Medtech"],
      ["Cyclic Materials", "Toronto", "Cleantech"],
      ["Eavor Technologies", "Calgary", "Energy-Tech"],
      ["GHGSat", "Montréal", "Spacetech"],
      ["Blackline Safety", "Calgary", "IoT/Safety"],
      ["Colab Software", "St. John's", "Engineering Software"],
      ["Spellbook", "St. John's", "Legal AI"],
      ["Electrovaya", "Toronto", "Energy Storage / Batteries"],
      ["Relay", "Toronto", "Fintech (SMB banking)"],
    ];

    for (const c of onCusp) {
      const hqLoc = hqLocations.cusp[c[0]];
      const logoEntry = companyLogos.cusp[c[0]];
      await client.query(
        `INSERT INTO companies_on_cusp (company_name, hq_cma, sector_focus, hq_address, hq_lat, hq_lng, logo_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [...c, hqLoc?.address ?? null, hqLoc?.lat ?? null, hqLoc?.lng ?? null, logoEntry?.logoUrl ?? null]
      );
    }
    console.log(`✅ Seeded ${onCusp.length} companies on the cusp`);

    // ── CMA Metadata (Editorial descriptions for Tech Hubs) ──────────────
    const cmaMetadata = [
      ["Ottawa-Gatineau", "Deep-Tech Quiet Compounder", "Historical titan generating nearly 70% of all-time value — quietly compounding from Kanata's silicon roots into semiconductors, defence, cybersecurity, and SaaS."],
      ["Toronto", "Modern Growth Engine", "Dominates 2020s volume."],
      ["Waterloo-Kitchener-C", "Durable Platform Hub", "Built around lasting anchors."],
      ["Montréal", "High-Value Scale", "Fewer companies, but large average scale."],
      ["Vancouver", "Diverse Deep-Tech", "Strongest AgTech/CleanTech mix."],
      ["St. John's", "Fintech Outpost", "Home to Verafin."],
      ["Calgary", "Energy-Tech Hub", "Scaling Benevity and Neo Financial."],
      ["Québec City", "AI & Auto Hub", "Led by Coveo and LeddarTech."],
      ["Edmonton", "New Node Hub", "Crossed with Jobber."],
      ["Hamilton", "Edtech Expansion", "HQ for Prodigy Education."],
      ["Winnipeg", "Prairie AgTech", "Home to Farmers Edge."],
      ["Sherbrooke", "Quantum Valley", "Global leader in quantum computing and cooling tech."],
      ["Victoria", "Island SaaS", "Growing hub for specialized software and remote talent."],
    ];

    for (const m of cmaMetadata) {
      await client.query(
        `INSERT INTO cma_metadata (cma, lens, description)
         VALUES ($1, $2, $3)
         ON CONFLICT (cma) DO UPDATE SET lens = EXCLUDED.lens, description = EXCLUDED.description`,
        m
      );
    }
    console.log(`✅ Seeded ${cmaMetadata.length} CMA metadata entries`);

    await client.query("COMMIT");
    console.log("🎉 UnicornNorth database refreshed with updated 2026 CPI-adjusted dataset!");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
