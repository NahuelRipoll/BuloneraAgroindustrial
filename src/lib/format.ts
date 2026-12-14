const pesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const withCents = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 2 });

export function toCents(value: number) {
  return Math.round(value * 100);
}

export function formatCurrency(value: number) {
  const cents = toCents(value);
  return (cents % 100 ? withCents : pesos).format(cents / 100);
}
