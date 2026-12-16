const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCurrencyFromCents(amountCents: number) {
  return usdFormatter.format(amountCents / 100);
}
