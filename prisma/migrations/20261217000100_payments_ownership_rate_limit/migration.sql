ALTER TABLE "Expense" ADD COLUMN "createdByUserId" TEXT;
UPDATE "Expense" SET "createdByUserId" = "paidByUserId";
ALTER TABLE "Expense" ALTER COLUMN "createdByUserId" SET NOT NULL;
ALTER TABLE "Chore" ADD COLUMN "createdByUserId" TEXT;
UPDATE "Chore" SET "createdByUserId" = "assignedUserId";
ALTER TABLE "Chore" ALTER COLUMN "createdByUserId" SET NOT NULL;

CREATE TABLE "Payment" (
  "id" TEXT NOT NULL,
  "householdId" TEXT NOT NULL,
  "fromUserId" TEXT NOT NULL,
  "toUserId" TEXT NOT NULL,
  "recordedByUserId" TEXT NOT NULL,
  "amountCents" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Payment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Payment_amountCents_check" CHECK ("amountCents" > 0),
  CONSTRAINT "Payment_distinct_users_check" CHECK ("fromUserId" <> "toUserId")
);
CREATE TABLE "RateLimitBucket" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "Expense_createdByUserId_idx" ON "Expense"("createdByUserId");
CREATE INDEX "Chore_createdByUserId_idx" ON "Chore"("createdByUserId");
CREATE INDEX "Payment_householdId_createdAt_idx" ON "Payment"("householdId", "createdAt");
CREATE INDEX "Payment_fromUserId_toUserId_idx" ON "Payment"("fromUserId", "toUserId");
CREATE INDEX "RateLimitBucket_expiresAt_idx" ON "RateLimitBucket"("expiresAt");
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Chore" ADD CONSTRAINT "Chore_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_recordedByUserId_fkey" FOREIGN KEY ("recordedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
