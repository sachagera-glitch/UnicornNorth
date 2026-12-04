-- AlterTable
ALTER TABLE "unicorns" ADD COLUMN "hq_address" TEXT,
ADD COLUMN "hq_lat" DOUBLE PRECISION,
ADD COLUMN "hq_lng" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "companies_on_cusp" ADD COLUMN "hq_address" TEXT,
ADD COLUMN "hq_lat" DOUBLE PRECISION,
ADD COLUMN "hq_lng" DOUBLE PRECISION;
