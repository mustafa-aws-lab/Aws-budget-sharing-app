-- CreateTable
CREATE TABLE "SettledExpenseDismissal" (
    "expenseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dismissedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SettledExpenseDismissal_pkey" PRIMARY KEY ("expenseId","userId")
);

-- CreateIndex
CREATE INDEX "SettledExpenseDismissal_userId_idx" ON "SettledExpenseDismissal"("userId");

-- AddForeignKey
ALTER TABLE "SettledExpenseDismissal" ADD CONSTRAINT "SettledExpenseDismissal_expenseId_fkey" FOREIGN KEY ("expenseId") REFERENCES "Expense"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettledExpenseDismissal" ADD CONSTRAINT "SettledExpenseDismissal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
