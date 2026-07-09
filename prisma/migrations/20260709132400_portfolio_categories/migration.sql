-- CreateTable
CREATE TABLE "PortfolioCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "pageDescription" TEXT NOT NULL DEFAULT '',
    "coverUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioCategory_pkey" PRIMARY KEY ("id")
);

-- Backfill categories from existing photo rows
INSERT INTO "PortfolioCategory" ("name", "slug", "description", "pageDescription", "sortOrder", "updatedAt")
SELECT
    d."categoria",
    lower(regexp_replace(regexp_replace(trim(d."categoria"), '[^a-zA-Z0-9]+', '-', 'g'), '(^-+|-+$)', '', 'g')),
    CASE d."categoria"
        WHEN 'Ritratti' THEN 'Volti e identità catturati con luce naturale e intensità narrativa.'
        WHEN 'Moda' THEN 'Campagne, lookbook e editoriale moda tra estetica e movimento.'
        WHEN 'Editoriale' THEN 'Storie visive e narrazioni per brand e pubblicazioni.'
        ELSE ''
    END,
    '',
    (ROW_NUMBER() OVER (ORDER BY d."categoria")) - 1,
    CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "categoria" FROM "PortfolioPhoto") AS d;

-- Default cover from the most recent photo per category
UPDATE "PortfolioCategory" AS c
SET "coverUrl" = latest."foto_web"
FROM (
    SELECT DISTINCT ON ("categoria") "categoria", "foto_web"
    FROM "PortfolioPhoto"
    ORDER BY "categoria", "createdAt" DESC
) AS latest
WHERE c."name" = latest."categoria";

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioCategory_name_key" ON "PortfolioCategory"("name");
CREATE UNIQUE INDEX "PortfolioCategory_slug_key" ON "PortfolioCategory"("slug");
CREATE INDEX "PortfolioCategory_sortOrder_idx" ON "PortfolioCategory"("sortOrder");

-- AlterTable
ALTER TABLE "PortfolioPhoto" ADD COLUMN "categoryId" INTEGER;

UPDATE "PortfolioPhoto" AS p
SET "categoryId" = c."id"
FROM "PortfolioCategory" AS c
WHERE p."categoria" = c."name";

ALTER TABLE "PortfolioPhoto" ALTER COLUMN "categoryId" SET NOT NULL;

-- DropIndex
DROP INDEX "PortfolioPhoto_categoria_idx";

-- AlterTable
ALTER TABLE "PortfolioPhoto" DROP COLUMN "categoria";

-- CreateIndex
CREATE INDEX "PortfolioPhoto_categoryId_idx" ON "PortfolioPhoto"("categoryId");

-- AddForeignKey
ALTER TABLE "PortfolioPhoto" ADD CONSTRAINT "PortfolioPhoto_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "PortfolioCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
