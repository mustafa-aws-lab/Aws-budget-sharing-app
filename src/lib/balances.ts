export type BalanceMember = {
  id: string;
  name: string;
};

export type BalanceExpense = {
  amountCents: number;
  paidByUserId: string;
};
export type BalancePayment = { amountCents: number; fromUserId: string; toUserId: string };

export type PeerDebt = {
  fromUser: BalanceMember;
  toUser: BalanceMember;
  amountCents: number;
};

/**
 * Splits every unsettled expense evenly, assigning any leftover cents by
 * ascending member ID so the result stays deterministic regardless of input order.
 */
export function calculateNetBalances(
  householdMembers: readonly BalanceMember[],
  unsettledExpenses: readonly BalanceExpense[],
  payments: readonly BalancePayment[] = [],
): PeerDebt[] {
  if (householdMembers.length === 0) return [];

  const members = [...householdMembers].sort((left, right) => left.id.localeCompare(right.id));
  const memberById = new Map(members.map((member) => [member.id, member]));
  const netCentsByUserId = new Map(members.map((member) => [member.id, 0]));

  for (const expense of unsettledExpenses) {
    if (!Number.isSafeInteger(expense.amountCents) || expense.amountCents < 0) {
      throw new RangeError("Expense amountCents must be a non-negative safe integer.");
    }

    if (!memberById.has(expense.paidByUserId)) {
      throw new Error("Every expense payer must be a member of this household.");
    }

    const baseShare = Math.floor(expense.amountCents / members.length);
    const remainderCents = expense.amountCents % members.length;

    members.forEach((member, index) => {
      const shareCents = baseShare + (index < remainderCents ? 1 : 0);
      netCentsByUserId.set(member.id, netCentsByUserId.get(member.id)! - shareCents);
    });

    netCentsByUserId.set(
      expense.paidByUserId,
      netCentsByUserId.get(expense.paidByUserId)! + expense.amountCents,
    );
  }

  for (const payment of payments) {
    if (!Number.isSafeInteger(payment.amountCents) || payment.amountCents < 0) {
      throw new RangeError("Payment amountCents must be a non-negative safe integer.");
    }
    if (!memberById.has(payment.fromUserId) || !memberById.has(payment.toUserId)) {
      throw new Error("Every payment participant must be a member of this household.");
    }
    netCentsByUserId.set(payment.fromUserId, netCentsByUserId.get(payment.fromUserId)! + payment.amountCents);
    netCentsByUserId.set(payment.toUserId, netCentsByUserId.get(payment.toUserId)! - payment.amountCents);
  }

  const debtors = members
    .map((member) => ({ member, cents: -(netCentsByUserId.get(member.id) ?? 0) }))
    .filter((entry) => entry.cents > 0);
  const creditors = members
    .map((member) => ({ member, cents: netCentsByUserId.get(member.id) ?? 0 }))
    .filter((entry) => entry.cents > 0);

  const debts: PeerDebt[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amountCents = Math.min(debtor.cents, creditor.cents);

    debts.push({
      fromUser: debtor.member,
      toUser: creditor.member,
      amountCents,
    });

    debtor.cents -= amountCents;
    creditor.cents -= amountCents;

    if (debtor.cents === 0) debtorIndex += 1;
    if (creditor.cents === 0) creditorIndex += 1;
  }

  return debts;
}
