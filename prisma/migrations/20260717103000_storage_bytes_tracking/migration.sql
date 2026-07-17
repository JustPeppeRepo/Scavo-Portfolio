-- Track R2 object sizes in DB to avoid ListObjectsV2 on every admin page load.
ALTER TABLE "PortfolioPhoto" ADD COLUMN "storageBytes" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "PortfolioCategory" ADD COLUMN "coverStorageBytes" INTEGER NOT NULL DEFAULT 0;
