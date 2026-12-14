"use client";

import { useState, useTransition } from "react";
import { sendTestEmail } from "@/app/admin/actions";

type Setup = { provider: string | null; backups: string[]; from: string; replyTo: string };

/** Admin > Settings: is email working, from which address, and a button to prove it. */
export function EmailStatusCard({ setup }: { setup: Setup }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok?: string; error?: string } | null>(null);
  const on = !!setup.provider;

  return (
    <section className="rounded-lg border border-line bg-white">
      <h2 className="flex items-center justify-between border-b border-line px-5 py-4 text-sm font-medium">
        Sending emails
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${on ? "bg-sage-soft text-olive" : "bg-peach-soft text-wine"}`}>
          {on ? `On, with ${setup.provider}` : "Not set up"}
        </span>
      </h2>
      <div className="space-y-3 p-5 text-sm">
        {on ? (
          <>
            <p className="text-muted">Order updates, cancellations with their reason, receipts and sign-in codes go out by email.</p>
            <dl className="space-y-1 text-xs">
              <div><dt className="inline text-muted">From: </dt><dd className="inline break-all">{setup.from}</dd></div>
              {setup.replyTo && <div><dt className="inline text-muted">Replies go to: </dt><dd className="inline break-all">{setup.replyTo}</dd></div>}
              {setup.backups.length > 0 && <div><dt className="inline text-muted">Backup: </dt><dd className="inline">{setup.backups.join(", ")}</dd></div>}
            </dl>
          </>
        ) : (
          <>
            <p className="text-muted">Customers aren&apos;t getting emails yet. For now each email is only printed in the window running the site.</p>
            <ol className="list-decimal space-y-1 pl-4 text-xs text-muted">
              <li>In Brevo, add and verify a sender for the shop, then create an API key.</li>
              <li>Put the key in <code className="text-ink">BREVO_API_KEY</code> and the sender in <code className="text-ink">EMAIL_FROM</code>: in the <code className="text-ink">.env</code> file here, or in Vercel for the live site.</li>
              <li>Restart or redeploy the site, then press the button below.</li>
            </ol>
          </>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => start(async () => setResult(await sendTestEmail()))}
          className="btn-light h-10 w-full"
        >
          {pending ? "Sending…" : "Send me a test email"}
        </button>
        {result && (
          <p role="status" className={`text-xs ${result.ok ? "text-olive" : "text-wine"}`}>{result.ok ?? result.error}</p>
        )}
      </div>
    </section>
  );
}
