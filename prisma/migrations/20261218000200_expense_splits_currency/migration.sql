-- CreateEnum
CREATE TYPE "HouseholdCurrency" AS ENUM ('USD', 'PKR');

-- AlterTable
ALTER TABLE "Household" ADD COLUMN     "currency" "HouseholdCurrency" NOT NULL DEFAULT 'USD';

-- AlterTable
ALTER TABLE "SettlementExpense" ADD COLUMN     "splitSignature" TEXT;

-- CreateTable
CREATE TABLE "ExpenseParticipant" (
    "expenseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "shareCents" INTEGER NOT NULL,

    CONSTRAINT "ExpenseParticipant_pkey" PRIMARY KEY ("expenseId","userId")
);

-- CreateIndex
CREATE INDEX "ExpenseParticipant_userId_idx" ON "ExpenseParticipant"("userId");

-- AddForeignKey
ALTER TABLE "ExpenseParticipant" ADD CONSTRAINT "ExpenseParticipant_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpenseParticipant" ADD CONSTRAINT "ExpenseParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Preserve the existing equal split as a snapshot for each expense.
INSERT INTO "ExpenseParticipant" ("expenseId", "userId", "shareCents")
SELECT "expenseId", "userId", ("amountCents" / "memberCount")::integer
  + CASE WHEN "position" <= ("amountCents" % "memberCount") THEN 1 ELSE 0 END
FROM (
  SELECT e.id AS "expenseId", m."userId", e."amountCents",
    count(*) OVER (PARTITION BY e.id) AS "memberCount",
    row_number() OVER (PARTITION BY e.id ORDER BY m."userId" COLLATE "C") AS "position"
  FROM "Expense" e JOIN "HouseholdMember" m ON m."householdId" = e."householdId"
) shares;

UPDATE "SettlementExpense" s SET "splitSignature" = shares.signature
FROM (
  SELECT "expenseId", string_agg("userId" || ':' || "shareCents"::text, '|' ORDER BY "userId" COLLATE "C") AS signature
  FROM "ExpenseParticipant" GROUP BY "expenseId"
) shares WHERE s."expenseId" = shares."expenseId";
