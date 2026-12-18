// Ready-made reasons for cancelling an order. The chosen one is emailed to the customer
// and shown on their tracking page, so each is written to them, kindly and plainly.
// Each has its own next step, which the cancellation email adds under the reason.

const REASONS = [
  ["Some of the flowers you chose aren't available right now",
    "Our florists can make you something just as lovely from what's fresh today, at the same price. Reply to this email and we'll suggest a few ideas."],
  ["You asked us to cancel it",
    "There's nothing more you need to do. Whenever you'd like flowers again, we'll be here."],
  ["We couldn't reach you to confirm the order",
    "We tried calling the number on your order but couldn't get through. If you still want it, reply with a good time to call, or place it again and we'll confirm it straight away."],
  ["We can't deliver to that address yet",
    "We're growing our delivery area. If you have another address in the city, such as a work or family address, reply and we'll gladly deliver there instead."],
  ["We can't deliver on the date or time you chose",
    "That slot was already full. Reply with another date or time that suits you, and we'll set your order up again."],
  ["The delivery address was incomplete and we couldn't reach you to check it",
    "Reply with the full address, including the house number and a nearby landmark, and we'll put your order back on."],
  ["It looked like a repeat of another order you placed",
    "Your other order is still going ahead. If you did mean to order twice, reply and we'll put this one back on."],
] as const;

export const CANCEL_REASONS = REASONS.map(([reason]) => reason);

const OTHER_STEP = "If this wasn't expected, or you'd like to place it again, just reply to this email and we'll help.";

/** What the customer can do next, for the reason they were given (which may carry a note after it). */
export function cancelNextStep(reason: string): string {
  const r = reason.trim();
  return REASONS.find(([preset]) => r.startsWith(preset))?.[1] ?? OTHER_STEP;
}

/** True when the customer asked for the cancellation, so the email confirms instead of apologising. */
export const customerAsked = (reason: string) => reason.trim().startsWith(REASONS[1][0]);

export const CANCEL_REASON_MAX = 300;

/** Joins the chosen reason and the optional note into what the customer reads. */
export function cancelReasonText(reason: string, note: string): string {
  const r = reason.trim();
  const n = note.trim().replace(/\s+/g, " ");
  const text = r && n ? `${r.replace(/[.!]$/, "")}. ${n}` : r || n;
  return text.slice(0, CANCEL_REASON_MAX);
}
