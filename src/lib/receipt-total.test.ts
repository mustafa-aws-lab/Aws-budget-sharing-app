import { expect, test } from "vitest";
import { receiptTotal } from "./receipt-total";

test("reads a labelled receipt total", () => {
  expect(receiptTotal("Subtotal 3.21\nTotal $4.50\nCash 20")).toBe("4.50");
  expect(receiptTotal("GRAND TOTAL: PKR 1,205.00")).toBe("1205.00");
});

test("does not suggest an ambiguous amount", () => {
  expect(receiptTotal("SUBTOTAL 22.50\nChange 1.00")).toBeNull();
  expect(receiptTotal("Total 20,34")).toBeNull();
});
