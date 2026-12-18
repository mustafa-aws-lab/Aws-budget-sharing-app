export type Currency = "USD" | "PKR";
const formatters = {
  USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
  PKR: new Intl.NumberFormat("en-US", { style: "currency", currency: "PKR" }),
};

export function formatCurrencyFromCents(amountCents: number, currency: Currency = "USD") {
  return formatters[currency].format(amountCents / 100);
}

export function dollarsToCents(value: string): number | null {
  const normalized = value.trim();
  if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [dollars, cents = ""] = normalized.split(".");
  const amount = Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  return Number.isSafeInteger(amount) && amount > 0 && amount <= 2_147_483_647 ? amount : null;
}
