"use client";

import { askConfirm } from "@/components/admin/confirm";
import { useRef, useState, useTransition } from "react";
import { deleteOrder, updateOrderStatus } from "@/app/admin/actions";
import { CANCEL_REASONS, CANCEL_REASON_MAX, cancelReasonText } from "@/lib/cancel-reasons";
import { ORDER_STATUSES, cn } from "@/lib/utils";
import { useToast } from "../toast";

const OTHER = "other";

export function OrderStatusSelect({ id, status, number, compact }: { id: string; status: string; number?: number; compact?: boolean }) {
  const [pending, start] = useTransition();
  const { toast } = useToast();
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<string>(CANCEL_REASONS[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const save = (next: string, reason = "") =>
    start(async () => {
      const res = await updateOrderStatus(id, next, reason);
      if (res?.error) toast(res.error, { tone: "error" });
      else if (next === "CANCELLED") toast("Order cancelled. The customer has been emailed the reason.");
    });

  const openCancel = () => {
    setChoice(CANCEL_REASONS[0]);
    setNote("");
    setError("");
    dialog.current?.showModal();
  };

  const confirmCancel = () => {
    const reason = cancelReasonText(choice === OTHER ? "" : choice, note);
    if (reason.length < 3) return setError("Write a short reason. The customer will see it.");
    dialog.current?.close();
    save("CANCELLED", reason);
  };

  return (
    <>
      <select
        value={status}
        disabled={pending}
        aria-label="Order status"
        onChange={async (e) => {
          const next = e.target.value;
          if (next === "CANCELLED") return openCancel();
          if (status === "CANCELLED" && !(await askConfirm("Reopen this order? Its items are taken out of stock again and the customer is emailed.", "Reopen order"))) return;
          save(next);
        }}
        className={cn("field capitalize", compact ? "h-9 w-36 text-base md:h-8 md:w-32 md:text-xs" : "h-10")}
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
        ))}
      </select>

      <dialog
        ref={dialog}
        aria-labelledby={`cancel-${id}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line bg-white p-0 text-left text-ink normal-case backdrop:bg-ink/50"
      >
        <form method="dialog" onSubmit={(e) => { e.preventDefault(); confirmCancel(); }} className="p-6">
          <h2 id={`cancel-${id}`} className="text-lg font-medium">Cancel order{number ? ` RV-${number}` : ""}?</h2>
          <p className="mt-1 text-sm text-muted">Its items go back into stock. The customer gets an email with the reason you choose, and sees it on their tracking page.</p>

          <fieldset className="mt-5 space-y-2">
            <legend className="mb-2 text-xs font-medium">Why is it being cancelled?</legend>
            {[...CANCEL_REASONS, OTHER].map((r) => (
              <label key={r} className={cn("flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 text-sm", choice === r ? "border-ink bg-sand" : "border-line")}>
                <input type="radio" name="reason" value={r} checked={choice === r} onChange={() => { setChoice(r); setError(""); }} className="mt-0.5 accent-[#34392f]" />
                <span>{r === OTHER ? "Something else (write it below)" : r}</span>
              </label>
            ))}
          </fieldset>

          <label className="mt-4 block text-xs font-medium">
            {choice === OTHER ? "Reason for the customer" : "Add a note for the customer (optional)"}
            <textarea
              value={note}
              onChange={(e) => { setNote(e.target.value); setError(""); }}
              maxLength={CANCEL_REASON_MAX - 80}
              rows={3}
              placeholder={choice === OTHER ? "e.g. The roses didn't meet our standard today." : "e.g. We'd be glad to send something similar instead, just reply to this email."}
              className="field mt-1.5 h-auto py-2 font-normal"
            />
          </label>
          {error && <p role="alert" className="mt-2 text-xs text-wine">{error}</p>}

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn-light h-10">Keep order</button>
            <button type="submit" className="btn-wine h-10">Cancel order</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export function DeleteOrderButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={async () => {
        if ((await askConfirm("Permanently delete this order? This cannot be undone and stock is not restored."))) start(() => deleteOrder(id));
      }}
      className="text-sm text-wine hover:underline"
    >
      Delete order
    </button>
  );
}
