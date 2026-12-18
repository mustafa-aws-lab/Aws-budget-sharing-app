export type ExpenseShare = { userId: string; shareCents: number };

export function splitEvenly(amountCents: number, userIds: readonly string[]): ExpenseShare[] {
  if (!Number.isSafeInteger(amountCents) || amountCents < 0 || !userIds.length || new Set(userIds).size !== userIds.length) {
    throw new RangeError("A valid amount and distinct participants are required.");
  }
  const ids = [...userIds].sort();
  const base = Math.floor(amountCents / ids.length);
  return ids.map((userId, index) => ({ userId, shareCents: base + (index < amountCents % ids.length ? 1 : 0) }));
}

export function splitSignature(shares: readonly ExpenseShare[]) {
  return [...shares].sort((a, b) => a.userId < b.userId ? -1 : a.userId > b.userId ? 1 : 0)
    .map(({ userId, shareCents }) => `${userId}:${shareCents}`).join("|");
}
