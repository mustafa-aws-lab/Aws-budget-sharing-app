import { describe, expect, it } from "vitest";
import { matchingSettlementIds } from "./settlement-snapshot";

const expense = { id: "e1", title: "Groceries", amountCents: 1200, paidByUserId: "a", isSettled: false,
  participants: [{ userId: "a", shareCents: 600 }, { userId: "b", shareCents: 600 }] };
const snapshot = { expenseId: "e1", title: "Groceries", amountCents: 1200, paidByUserId: "a", splitSignature: "a:600|b:600", expense };

describe("settlement snapshots", () => {
  it("returns only the expenses captured in the request", () => {
    expect(matchingSettlementIds("PENDING", [snapshot])).toEqual(["e1"]);
  });
  it("rejects a second decision", () => {
    expect(matchingSettlementIds("APPROVED", [snapshot])).toBeNull();
  });
  it("rejects changed amounts and splits", () => {
    expect(matchingSettlementIds("PENDING", [{ ...snapshot, expense: { ...expense, amountCents: 1300 } }])).toBeNull();
    expect(matchingSettlementIds("PENDING", [{ ...snapshot, expense: { ...expense, participants: [{ userId: "a", shareCents: 1200 }] } }])).toBeNull();
  });
  it("rejects a deleted expense", () => {
    expect(matchingSettlementIds("PENDING", [{ ...snapshot, expense: null }])).toBeNull();
  });
});
