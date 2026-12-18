import { splitEvenly, type ExpenseShare } from "./expense-split";

export type BalanceMember = {
  id: string;
  name: string;
};

export type BalanceExpense = {
  amountCents: number;
  paidByUserId: string;
  participants?: readonly ExpenseShare[];
};
export type BalancePayment = { amountCents: number; fromUserId: string; toUserId: string };

export type PeerDebt = {
  fromUser: BalanceMember;
  toUser: BalanceMember;
  amountCents: number;
};

/**
 * Applies expense shares and payments, then simplifies the resulting balances.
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

    const shares = expense.participants?.length ? expense.participants : splitEvenly(expense.amountCents, members.map((member) => member.id));
    if (shares.some((share) => !memberById.has(share.userId) || !Number.isSafeInteger(share.shareCents) || share.shareCents < 0) ||
      shares.reduce((sum, share) => sum + share.shareCents, 0) !== expense.amountCents) throw new Error("Invalid expense split.");
    for (const share of shares) netCentsByUserId.set(share.userId, netCentsByUserId.get(share.userId)! - share.shareCents);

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

  const nonzero = members.filter((member) => netCentsByUserId.get(member.id) !== 0);
  const groups: BalanceMember[][] = [];
  if (nonzero.length > 0 && nonzero.length <= 18) {
    // Find the greatest number of zero-sum groups. Each group needs at most size - 1 transfers.
    const size = 1 << nonzero.length;
    const sums = new Float64Array(size);
    const scores = new Uint8Array(size);
    const choices = new Uint8Array(size);
    for (let mask = 1; mask < size; mask++) {
      const bit = mask & -mask;
      const index = 31 - Math.clz32(bit);
      sums[mask] = sums[mask ^ bit] + netCentsByUserId.get(nonzero[index].id)!;
      let best = -1;
      for (let remaining = mask; remaining; remaining &= remaining - 1) {
        const candidate = remaining & -remaining;
        const score = scores[mask ^ candidate];
        if (score > best) { best = score; choices[mask] = 31 - Math.clz32(candidate); }
      }
      scores[mask] = best + (sums[mask] === 0 ? 1 : 0);
    }
    const order: BalanceMember[] = [];
    for (let mask = size - 1; mask;) {
      const index = choices[mask];
      order.push(nonzero[index]);
      mask ^= 1 << index;
    }
    let group: BalanceMember[] = [];
    let sum = 0;
    for (const member of order.reverse()) {
      group.push(member);
      sum += netCentsByUserId.get(member.id)!;
      if (sum === 0) { groups.push(group); group = []; }
    }
  } else if (nonzero.length) groups.push(nonzero);

  const debts: PeerDebt[] = [];
  for (const group of groups) {
    const ordered = group.sort((left, right) => left.id.localeCompare(right.id));
    const debtors = ordered
      .map((member) => ({ member, cents: -(netCentsByUserId.get(member.id) ?? 0) }))
      .filter((entry) => entry.cents > 0);
    const creditors = ordered
      .map((member) => ({ member, cents: netCentsByUserId.get(member.id) ?? 0 }))
      .filter((entry) => entry.cents > 0);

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
  }

  return debts;
}
