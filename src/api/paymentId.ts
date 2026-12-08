/** Extract mock/gateway payment id from nested or flat API payloads. */
export function extractPaymentId(payload: {
  paymentId?: string | null;
  payment_id?: string | null;
  payment?: { id?: string | null } | null;
  subscription?: { payment_id?: string | null } | null;
} | null | undefined): string | null {
  if (!payload) return null;
  return (
    payload.paymentId ||
    payload.payment_id ||
    payload.payment?.id ||
    payload.subscription?.payment_id ||
    null
  );
}
