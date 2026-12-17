import { describe, expect, it } from "vitest";
import { canManageCreatedRecord } from "./household-access";

describe("household record access", () => {
  it("allows a creator to manage their record", () => {
    expect(canManageCreatedRecord("member-a", "member-a")).toBe(true);
  });
  it("denies another household member from managing it", () => {
    expect(canManageCreatedRecord("member-b", "member-a")).toBe(false);
  });
});
