export function orderLabel(id: string, number?: number) {
  return number ? "#" + number : id;
}

export function paymentLines(method: string, installments?: number | null) {
  return ["💳 *Método de pago:* " + method, ...(installments && installments > 1 ? ["*Cuotas:* " + installments] : [])];
}
