-- CreateTable
CREATE TABLE "SettlementAcknowledgement" (
    "requestId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "acknowledgedAt" TIMESTAMP(3),

    CONSTRAINT "SettlementAcknowledgement_pkey" PRIMARY KEY ("requestId","userId")
);

-- CreateTable
CREATE TABLE "SettlementDismissal" (
    "requestId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dismissedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SettlementDismissal_pkey" PRIMARY KEY ("requestId","userId")
);

-- CreateIndex
CREATE INDEX "SettlementAcknowledgement_userId_idx" ON "SettlementAcknowledgement"("userId");

-- CreateIndex
CREATE INDEX "SettlementDismissal_userId_idx" ON "SettlementDismissal"("userId");

-- AddForeignKey
ALTER TABLE "SettlementAcknowledgement" ADD CONSTRAINT "SettlementAcknowledgement_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SettlementRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementAcknowledgement" ADD CONSTRAINT "SettlementAcknowledgement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementDismissal" ADD CONSTRAINT "SettlementDismissal_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "SettlementRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementDismissal" ADD CONSTRAINT "SettlementDismissal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Only pending requests need acknowledgements. The requester already submitted the request.
INSERT INTO "SettlementAcknowledgement" ("requestId", "userId", "acknowledgedAt")
SELECT r.id, people."userId", CASE WHEN people."userId" = r."requestedByUserId" THEN r."createdAt" ELSE NULL END
FROM "SettlementRequest" r
JOIN (
  SELECT id AS "requestId", "requestedByUserId" AS "userId" FROM "SettlementRequest"
  UNION SELECT "requestId", "paidByUserId" FROM "SettlementExpense"
  UNION SELECT s."requestId", p."userId" FROM "SettlementExpense" s JOIN "ExpenseParticipant" p ON p."expenseId" = s."expenseId"
  UNION SELECT l."requestId", p."fromUserId" FROM "SettlementRequestPayment" l JOIN "Payment" p ON p.id = l."paymentId"
  UNION SELECT l."requestId", p."toUserId" FROM "SettlementRequestPayment" l JOIN "Payment" p ON p.id = l."paymentId"
) people ON people."requestId" = r.id
WHERE r.status = 'PENDING';
