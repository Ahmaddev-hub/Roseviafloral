// Ready-made reasons for cancelling an order. The chosen one is emailed to the customer
// and shown on their tracking page, so each is written to them, kindly and plainly.

export const CANCEL_REASONS = [
  "Some of the flowers you chose aren't available right now",
  "You asked us to cancel it",
  "We couldn't reach you to confirm the order",
  "We can't deliver to that address yet",
  "It looked like a repeat of another order you placed",
] as const;

export const CANCEL_REASON_MAX = 300;

/** Joins the chosen reason and the optional note into what the customer reads. */
export function cancelReasonText(reason: string, note: string): string {
  const r = reason.trim();
  const n = note.trim().replace(/\s+/g, " ");
  const text = r && n ? `${r.replace(/[.!]$/, "")}. ${n}` : r || n;
  return text.slice(0, CANCEL_REASON_MAX);
}
