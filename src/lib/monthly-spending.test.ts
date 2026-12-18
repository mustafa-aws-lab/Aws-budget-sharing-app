import { describe, expect, it } from "vitest";
import { monthlySpending } from "./monthly-spending";

describe("monthly spending", () => {
  it("groups amounts and counts by UTC month, newest first", () => {
    expect(monthlySpending([
      { createdAt: new Date("2026-11-30T23:59:00Z"), amountCents: 100 },
      { createdAt: new Date("2026-12-01T00:00:00Z"), amountCents: 200 },
      { createdAt: new Date("2026-12-18T12:00:00Z"), amountCents: 300 },
    ])).toEqual([{ month: "2026-12", amountCents: 500, count: 2 }, { month: "2026-11", amountCents: 100, count: 1 }]);
  });
});
