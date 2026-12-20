ALTER TABLE "User"
  ADD COLUMN "resetDigest" TEXT,
  ADD COLUMN "resetExpiresAt" TIMESTAMP(3),
  ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX "User_resetDigest_key" ON "User"("resetDigest");
