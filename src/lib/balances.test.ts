import { describe, expect, it } from "vitest";
import { calculateNetBalances } from "./balances";

describe("calculateNetBalances", () => {
  const members = [{ id: "a", name: "A" }, { id: "b", name: "B" }];
  it("shows who owes whom and applies partial payments", () => {
    expect(calculateNetBalances(members, [{ paidByUserId: "a", amountCents: 1000 }], [{ fromUserId: "b", toUserId: "a", amountCents: 400 }]))
      .toEqual([{ fromUser: members[1], toUser: members[0], amountCents: 100 }]);
  });
  it("splits remainder cents deterministically", () => {
    expect(calculateNetBalances(members, [{ paidByUserId: "a", amountCents: 101 }])).toEqual([{ fromUser: members[1], toUser: members[0], amountCents: 50 }]);
  });
});
