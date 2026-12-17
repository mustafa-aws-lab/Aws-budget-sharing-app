import { describe, expect, it } from "vitest";
import { dollarsToCents } from "./currency";

describe("dollarsToCents", () => {
  it.each([["12", 1200], ["12.3", 1230], ["0.01", 1], ["999.99", 99999]] as const)("converts %s to cents", (value, expected) => {
    expect(dollarsToCents(value)).toBe(expected);
  });
  it.each(["0", "-1", "1.001", "1e2", "21474836.48"])("rejects invalid amount %s", (value) => {
    expect(dollarsToCents(value)).toBeNull();
  });
});
