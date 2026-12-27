import { dollarsToCents } from "./currency";

// Only suggest clearly labelled totals. Never guess from the largest number.
export function receiptTotal(text: string) {
  for (const line of text.split(/\r?\n/).reverse()) {
    const match = line.match(
      /^\s*(?:grand\s+total|amount\s+due|total(?:\s+due)?)\s*[:=\-]?\s*(?:USD|PKR|Rs\.?|\$)?\s*([\d,]+(?:\.\d{1,2})?)\s*$/i,
    );
    if (!match || !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$|^\d+(?:\.\d{1,2})?$/.test(match[1])) continue;
    const cents = dollarsToCents(match[1].replaceAll(",", ""));
    if (cents) return (cents / 100).toFixed(2);
  }
  return null;
}
