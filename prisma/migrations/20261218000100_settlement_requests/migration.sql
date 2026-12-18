-- CreateEnum
CREATE TYPE "SettlementStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateTable
CREATE TABLE "SettlementRequest" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "status" "SettlementStatus" NOT NULL DEFAULT 'PENDING',
    "totalCents" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedByUserId" TEXT,
    "decidedAt" TIMESTAMP(3),
    "rejectionNote" TEXT,

    CONSTRAINT "SettlementRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SettlementExpense" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "expenseId" TEXT,
    "title" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "paidByUserId" TEXT NOT NULL,

    CONSTRAINT "SettlementExpense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SettlementRequestPayment" (
    "requestId" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,

    CONSTRAINT "SettlementRequestPayment_pkey" PRIMARY KEY ("requestId","paymentId")
);

-- CreateIndex
CREATE INDEX "SettlementRequest_householdId_createdAt_idx" ON "SettlementRequest"("householdId", "createdAt");

-- A household can have only one request awaiting a decision.
CREATE UNIQUE INDEX "SettlementRequest_one_pending_per_household" ON "SettlementRequest"("householdId") WHERE "status" = 'PENDING';

-- CreateIndex
CREATE INDEX "SettlementExpense_expenseId_idx" ON "SettlementExpense"("expenseId");

-- CreateIndex
CREATE UNIQUE INDEX "SettlementExpense_requestId_expenseId_key" ON "SettlementExpense"("requestId", "expenseId");

-- CreateIndex
CREATE INDEX "SettlementRequestPayment_paymentId_idx" ON "SettlementRequestPayment"("paymentId");

-- AddForeignKey
ALTER TABLE "SettlementRequest" ADD CONSTRAINT "SettlementRequest_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementRequest" ADD CONSTRAINT "SettlementRequest_requestedByUserId_fkey" FOREIGN KEY ("requestedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementRequest" ADD CONSTRAINT "SettlementRequest_decidedByUserId_fkey" FOREIGN KEY ("decidedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementExpense" ADD CONSTRAINT "SettlementExpense_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SettlementRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementExpense" ADD CONSTRAINT "SettlementExpense_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementRequestPayment" ADD CONSTRAINT "SettlementRequestPayment_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SettlementRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementRequestPayment" ADD CONSTRAINT "SettlementRequestPayment_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
