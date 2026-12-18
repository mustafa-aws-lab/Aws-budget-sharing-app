import { describe, expect, it } from "vitest";
import { everyoneAcknowledged } from "./settlement-acknowledgements";

describe("settlement acknowledgements", () => {
  it("waits for every participant", () => {
    expect(everyoneAcknowledged([{ acknowledgedAt: new Date() }, { acknowledgedAt: null }])).toBe(false);
    expect(everyoneAcknowledged([{ acknowledgedAt: new Date() }, { acknowledgedAt: new Date() }])).toBe(true);
  });
  it("does not treat an empty list as confirmation", () => {
    expect(everyoneAcknowledged([])).toBe(false);
  });
});
