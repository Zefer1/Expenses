const currencyFormatter = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR",
});

// "12.5" (NUMERIC arrives as text) -> "12,50 €"
export function formatCurrency(amount: string): string {
  return currencyFormatter.format(Number(amount));
}

// "2026-11-01" or "2026-11-01T00:00:00.000Z" -> "01/11/2026"
// Built from the text on purpose: new Date() would shift the day with the timezone.
export function formatDate(date: string): string {
  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}
