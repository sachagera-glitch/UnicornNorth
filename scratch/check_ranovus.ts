import "dotenv/config";
import { Pool } from "pg";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const count = await prisma.unicorn.count();
  console.log('Total unicorns in DB:', count);

  const ranovus = await prisma.unicorn.findFirst({
    where: { companyName: 'Ranovus' }
  });
  
  if (ranovus) {
    console.log('Ranovus found in DB:');
    console.log(JSON.stringify(ranovus, null, 2));
  } else {
    console.log('Ranovus NOT found in DB!');
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
