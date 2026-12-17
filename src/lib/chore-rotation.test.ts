import { describe, expect, it } from "vitest";
import { nextWeeklyChoreTurn } from "./chore-rotation";

describe("nextWeeklyChoreTurn", () => {
  it("advances the assignee and due date by one week", () => {
    expect(nextWeeklyChoreTurn(["a", "b", "c"], "b", new Date("2026-12-18T00:00:00Z")))
      .toEqual({ assignedUserId: "c", dueDate: new Date("2026-12-25T00:00:00Z") });
  });
  it("wraps the rotation and handles an absent assignee", () => {
    expect(nextWeeklyChoreTurn(["a", "b"], "b", new Date(0)).assignedUserId).toBe("a");
    expect(nextWeeklyChoreTurn(["a", "b"], "missing", new Date(0)).assignedUserId).toBe("a");
  });
});
