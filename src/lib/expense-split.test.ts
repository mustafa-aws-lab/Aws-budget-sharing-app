import { describe, expect, it } from "vitest";
import { splitEvenly, splitSignature } from "./expense-split";
import { calculateNetBalances } from "./balances";

describe("expense splits", () => {
  it("allocates remainder cents in a stable order", () => {
    const shares = splitEvenly(101, ["b", "a", "c"]);
    expect(shares).toEqual([{ userId: "a", shareCents: 34 }, { userId: "b", shareCents: 34 }, { userId: "c", shareCents: 33 }]);
    expect(splitSignature(shares)).toBe("a:34|b:34|c:33");
  });
  it("uses selected participants for balances", () => {
    const members = [{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C" }];
    expect(calculateNetBalances(members, [{ paidByUserId: "a", amountCents: 1000, participants: splitEvenly(1000, ["a", "b"]) }]))
      .toEqual([{ fromUser: members[1], toUser: members[0], amountCents: 500 }]);
  });
  it("rejects duplicate participants", () => {
    expect(() => splitEvenly(100, ["a", "a"])).toThrow();
  });
});
