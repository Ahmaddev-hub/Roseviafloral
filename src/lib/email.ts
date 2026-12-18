import "server-only";
import nodemailer from "nodemailer";
import { after } from "next/server";
import { noLinks, removeLinks } from "./input";
import { cancelNextStep, customerAsked } from "./cancel-reasons";

/**
 * Same delivery chain as Aura: Brevo HTTP API → Resend API → SMTP (nodemailer).
 * With nothing configured (local dev), emails are printed to the server console instead.
 */

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

/** Where customer replies go: the shop inbox, not the no-reply sending address. */
const replyTo = (m: Mail) => m.replyTo || process.env.EMAIL_REPLY_TO || undefined;

const FROM_NAME = process.env.EMAIL_FROM_NAME || "Rosévia";
const FROM_ADDR = process.env.EMAIL_FROM || "no-reply@rosevia.com";

async function viaBrevo(m: Mail) {
  if (!process.env.BREVO_API_KEY) return false;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ sender: { name: FROM_NAME, email: FROM_ADDR }, to: [{ email: m.to }], ...(replyTo(m) ? { replyTo: { email: replyTo(m) } } : {}), subject: m.subject, htmlContent: m.html, textContent: m.text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    // Brevo's short error code (e.g. "unauthorized") makes setup problems visible in the logs
    const { code = "" } = (await res.json().catch(() => ({}))) as { code?: string };
    throw new Error(`Brevo ${res.status} ${code}`);
  }
  return true;
}

async function viaResend(m: Mail) {
  if (!process.env.RESEND_API_KEY) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: `${FROM_NAME} <${FROM_ADDR}>`, to: [m.to], ...(replyTo(m) ? { reply_to: replyTo(m) } : {}), subject: m.subject, html: m.html, text: m.text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
  return true;
}

/** SMTP counts as set up only with a server, and for Gmail also the address and App Password. */
const isGmail = () => /gmail\.com$/i.test(process.env.SMTP_HOST ?? "");
const smtpReady = () => !!process.env.SMTP_HOST && (!isGmail() || (!!process.env.SMTP_USER && !!process.env.SMTP_PASS));
// Gmail only sends from the signed-in Gmail address, so that's the sender there
const smtpFrom = () => (isGmail() && process.env.SMTP_USER ? process.env.SMTP_USER : FROM_ADDR);

async function viaSmtp(m: Mail) {
  if (!smtpReady()) return false;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({ from: `${FROM_NAME} <${smtpFrom()}>`, to: m.to, replyTo: replyTo(m), subject: m.subject, html: m.html, text: m.text });
  return true;
}

export async function sendEmail(m: Mail) {
  for (const provider of [viaBrevo, viaResend, viaSmtp]) {
    try {
      if (await provider(m)) return true;
    } catch (e) {
      console.error(`[email] ${provider.name} failed, trying next provider:`, (e as Error).message);
    }
  }
  if (process.env.NODE_ENV !== "production") {
    console.log(`\n[email:dev] To: ${m.to}${replyTo(m) ? ` (replies to ${replyTo(m)})` : ""}\nSubject: ${m.subject}\n${m.text}\n`);
    return true;
  }
  console.error("[email] Not sent:", m.subject.replace(/\d{6}/, "******")); // codes stay out of the logs
  return false;
}

const PROVIDERS = [
  { name: "Brevo", send: viaBrevo, ready: () => !!process.env.BREVO_API_KEY },
  { name: "Resend", send: viaResend, ready: () => !!process.env.RESEND_API_KEY },
  { name: isGmail() ? "Gmail" : "SMTP", send: viaSmtp, ready: smtpReady },
];

/** What Admin > Settings shows: which service sends the emails, and from which address. */
export function emailSetup() {
  const ready = PROVIDERS.filter((p) => p.ready()).map((p) => p.name);
  const from = ready[0] === "Gmail" || ready[0] === "SMTP" ? smtpFrom() : FROM_ADDR;
  return { provider: ready[0] ?? null, backups: ready.slice(1), from: `${FROM_NAME} <${from}>`, replyTo: process.env.EMAIL_REPLY_TO || "" };
}

/** Like sendEmail, but says which service sent it or what went wrong, for the test button. */
export async function sendEmailReport(m: Mail): Promise<{ sentBy: string | null; errors: string[] }> {
  const errors: string[] = [];
  for (const p of PROVIDERS) {
    if (!p.ready()) continue;
    try {
      if (await p.send(m)) return { sentBy: p.name, errors };
    } catch (e) {
      errors.push(`${p.name}: ${(e as Error).message}`);
    }
  }
  return { sentBy: null, errors };
}

/** Sends after the response. `after` keeps the Vercel function alive until the email has gone out. */
export function sendEmailLater(m: Mail) {
  after(() => sendEmail(m).catch((e) => console.error("[email] send failed", e)));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#fdfcf9;font-family:Helvetica,Arial,sans-serif;color:#34392f">
  <div style="max-width:520px;margin:0 auto;padding:40px 24px">
    <p style="margin:0 0 32px"><img src="${siteUrl()}/email-logo.png" width="139" height="32" alt="Rosévia" style="display:block;border:0;height:32px;width:139px;font-family:Georgia,serif;font-size:24px;color:#34392f"></p>
    <h1 style="font-size:20px;font-weight:600;margin:0 0 16px">${esc(title)}</h1>
    ${body}
    <p style="margin-top:40px;padding-top:16px;border-top:1px solid #e6e1d5;font-size:12px;line-height:1.6;color:#6f7468">Rosévia Floral Boutique, Lahore<br><a href="${siteUrl()}" style="color:#6f7468">${esc(siteUrl().replace(/^https?:\/\//, ""))}</a></p>
  </div></body></html>`;
}

const button = (url: string, label: string) =>
  `<p><a href="${esc(url)}" style="display:inline-block;background:#34392f;color:#fdfcf9;padding:12px 24px;text-decoration:none;border-radius:999px">${esc(label)}</a></p>`;
const block = (text: string) => `<p style="white-space:pre-wrap;background:#fff;border:1px solid #e6e1d5;padding:16px">${esc(text)}</p>`;
const stopLink = (url: string) => `<p style="font-size:12px;color:#6f7468"><a href="${esc(url)}" style="color:#6f7468">Stop emails like this</a></p>`;

export const templates = {
  testEmail(when: string) {
    return {
      subject: "Test email from your Rosévia shop",
      text: `It works! Your shop can send emails. Order updates, sign-in codes and receipts will now reach your customers and team. Sent ${when}.`,
      html: layout("Email is working", `<p>Your shop can send emails. Order updates, sign-in codes and receipts will now reach your customers and team.</p><p style="font-size:13px;color:#6f7468">Sent ${esc(when)}.</p>`),
    };
  },
  welcome(name: string, shopUrl: string, accountUrl: string) {
    const perks = [
      "Track every order from the moment we confirm it to the moment it's delivered",
      "Check out faster, with your details already filled in",
      "See your past orders, so sending the same bouquet again is easy",
    ];
    return {
      subject: `Welcome to Rosévia, ${name}`,
      text: `Hi ${name},\n\nYour Rosévia account is ready. With it you can:\n\n${perks.map((p) => `- ${p}`).join("\n")}\n\nEvery bouquet is made to order by our florists from flowers bought fresh that morning, and we deliver across Lahore.\n\nStart browsing: ${shopUrl}\nYour account: ${accountUrl}\n\nQuestions? Just reply to this email.`,
      html: layout(`Welcome, ${name}`, `<p>Your Rosévia account is ready. With it you can:</p>
        <ul style="padding-left:18px;line-height:1.6">${perks.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        <p>Every bouquet is made to order by our florists from flowers bought fresh that morning, and we deliver across Lahore.</p>
        ${button(shopUrl, "Start browsing")}
        <p style="font-size:14px"><a href="${esc(accountUrl)}" style="color:#34392f">Go to your account</a></p>
        <p style="font-size:14px;color:#6f7468">Questions? Just reply to this email.</p>`),
    };
  },
  newSignIn(m: { name: string; device: string; when: string; resetUrl: string }) {
    return {
      subject: "New sign-in to your Rosévia account",
      text: `Hi ${m.name},\n\nYour Rosévia account was just signed in to on ${m.device}, ${m.when}.\n\nIf this was you, there's nothing to do.\n\nIf it wasn't you, choose a new password straight away. That signs out every other device: ${m.resetUrl}`,
      html: layout("New sign-in to your account", `<p>Hi ${esc(m.name)},</p><p>Your Rosévia account was just signed in to on a new device:</p>
        <p style="background:#fff;border:1px solid #e6e1d5;padding:12px 16px">${esc(m.device)}<br><span style="font-size:13px;color:#6f7468">${esc(m.when)}</span></p>
        <p>If this was you, there's nothing to do.</p>
        <p>If it wasn't you, choose a new password straight away. That signs out every other device.</p>${button(m.resetUrl, "Choose a new password")}`),
    };
  },
  // Sent instead of a sign-up code, so the website itself never reveals who has an account
  accountExists(m: { staff: boolean; login: string; forgot: string }) {
    const why = "Someone tried to create a Rosévia account with this email.";
    const ignore = "If it wasn't you, nothing has changed and you can ignore this email.";
    if (m.staff) {
      const note = "It belongs to a staff account, which can't be used for shopping. Please sign up with a different email.";
      return { subject: "This email can't be used to sign up", text: `${why} ${note} ${ignore}`, html: layout("Please use another email", `<p>${why} ${note}</p><p>${ignore}</p>`) };
    }
    return {
      subject: "You already have a Rosévia account",
      text: `${why} You already have one. If it was you, sign in: ${m.login} or choose a new password: ${m.forgot}. ${ignore}`,
      html: layout("You already have an account", `<p>${why} You already have one, so just sign in.</p>${button(m.login, "Sign in")}<p>Forgot your password? <a href="${esc(m.forgot)}" style="color:#34392f">Choose a new one</a>.</p><p style="font-size:13px;color:#6f7468">${ignore}</p>`),
    };
  },
  newSupport(m: { name: string; subject: string; message: string; url: string }) {
    const name = noLinks(m.name);
    return {
      subject: `New support message from ${name}`,
      text: `${name} wrote: ${m.subject}\n\n${m.message}\n\nReply here: ${m.url}`,
      html: layout("New support message", `<p>From <strong>${esc(name)}</strong>: ${esc(m.subject)}</p>${block(m.message)}${button(m.url, "Open support inbox")}`),
    };
  },
  supportReply(m: { name: string; subject: string; reply: string; original: string }) {
    // Anyone can write to support with someone else's email, so their own words go out without links
    const original = removeLinks(m.original);
    return {
      subject: `Re: ${noLinks(m.subject)}`,
      text: `Hi ${m.name},\n\n${m.reply}\n\nYour message:\n${original}`,
      html: layout("A reply from our team", `<p>Hi ${esc(m.name)},</p><p style="white-space:pre-wrap">${esc(m.reply)}</p><p style="margin-top:32px;font-size:13px;color:#6f7468">Your message:</p>${block(original)}`),
    };
  },
  lowStock(m: { items: { name: string; stock: number }[]; url: string }) {
    const lines = m.items.map((i) => (i.stock > 0 ? `${i.name}: ${i.stock} left` : `${i.name}: sold out`));
    return {
      subject: m.items.length === 1 ? `Low stock: ${m.items[0].name}` : `Low stock on ${m.items.length} products`,
      text: `These products are running low:\n\n${lines.join("\n")}\n\nUpdate stock: ${m.url}`,
      html: layout("Running low", `<ul style="padding-left:18px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>${button(m.url, "Update stock")}`),
    };
  },
  // Subjects below never name a product: they can show on a locked phone
  reviewRequest(m: { name: string; products: { name: string; url: string }[]; unsubscribe: string }) {
    return {
      subject: "How was your Rosévia order?",
      text: `Hi ${m.name}, we hope you like your order. A short review helps other customers:\n\n${m.products.map((p) => `${p.name}: ${p.url}`).join("\n")}\n\nStop emails like this: ${m.unsubscribe}`,
      html: layout("How was your order?", `<p>Hi ${esc(m.name)}, we hope you like your order. A short review helps other customers.</p>
        <ul style="padding-left:18px">${m.products.map((p) => `<li style="margin-bottom:8px"><a href="${esc(p.url)}" style="color:#34392f">Review ${esc(p.name)}</a></li>`).join("")}</ul>${stopLink(m.unsubscribe)}`),
    };
  },
  bagReminder(m: { name: string; url: string; unsubscribe: string }) {
    return {
      subject: "You left something in your bag",
      text: `Hi ${m.name}, your Rosévia bag is still waiting on the device you used. Open it: ${m.url}\n\nStop emails like this: ${m.unsubscribe}`,
      html: layout("Your bag is still here", `<p>Hi ${esc(m.name)}, your bag is still waiting on the device you used.</p>${button(m.url, "Open your bag")}${stopLink(m.unsubscribe)}`),
    };
  },
  receipt(m: { name: string; number: number; lines: string[]; total: string; trackUrl: string }) {
    return {
      subject: `Payment receipt for order RV-${m.number}`,
      text: `Hi ${m.name}, we've received your payment for order RV-${m.number}.\n\n${m.lines.join("\n")}\n\nPaid: ${m.total}\n\nYour order: ${m.trackUrl}`,
      html: layout("Payment received", `<p>Hi ${esc(m.name)}, we've received your payment for order <strong>RV-${m.number}</strong>.</p>
        <ul style="padding-left:18px">${m.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul><p>Paid: <strong>${esc(m.total)}</strong></p>${button(m.trackUrl, "View order")}`),
    };
  },
  refund(m: { name: string; number: number; amount: string; trackUrl: string }) {
    return {
      subject: `Refund for order RV-${m.number}`,
      text: `Hi ${m.name}, we've refunded ${m.amount} for order RV-${m.number}. If it hasn't reached you, reply to this email. Your order: ${m.trackUrl}`,
      html: layout("Your refund", `<p>Hi ${esc(m.name)}, we've refunded <strong>${esc(m.amount)}</strong> for order <strong>RV-${m.number}</strong>.</p><p>If it hasn't reached you, reply to this email.</p>${button(m.trackUrl, "View order")}`),
    };
  },
  staffReset(url: string) {
    return {
      subject: "Reset your Rosévia admin password",
      text: `Choose a new admin password here (valid for 30 minutes): ${url}\n\nIf you didn't ask for this, ignore this email and don't share the link.`,
      html: layout("Reset your admin password", `<p>Click below to choose a new admin password. The link is valid for 30 minutes.</p>${button(url, "Choose a new password")}
        <p style="font-size:13px;color:#6f7468">If you didn't ask for this, ignore this email and don't share the link.</p>`),
    };
  },
  staffPasswordChanged() {
    return {
      subject: "Your Rosévia admin password was changed",
      text: "Your admin password was just changed with a reset link. If this wasn't you, contact the store owner straight away.",
      html: layout("Your admin password was changed", "<p>It was just changed with a reset link. If this wasn't you, contact the store owner straight away.</p>"),
    };
  },
  otp(name: string, code: string) {
    return {
      subject: `${code} is your Rosévia verification code`,
      text: `Hi ${name},\n\nThanks for signing up to Rosévia. To finish creating your account, enter this code on the sign-up page:\n\n${code}\n\nIt expires in 10 minutes. If you didn't try to sign up, you can ignore this email and no account will be made.`,
      html: layout("Confirm your email", `<p>Hi ${esc(name)}, thanks for signing up to Rosévia. To finish creating your account, enter this code on the sign-up page:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:600;background:#fff;border:1px solid #e6e1d5;padding:16px;text-align:center">${code}</p>
        <p style="font-size:13px;color:#6f7468">It expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`),
    };
  },
  staffEmailCode(code: string) {
    return {
      subject: `${code} is your Rosévia admin code`,
      text: `Use ${code} to confirm this address for your Rosévia admin account. It expires in 10 minutes. If you didn't request this, ignore this email.`,
      html: layout("Confirm your new admin email", `<p>Enter this code in the admin panel:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:600;background:#fff;border:1px solid #e6e1d5;padding:16px;text-align:center">${code}</p>
        <p style="font-size:13px;color:#6f7468">It expires in 10 minutes. If you didn't request this, you can ignore this email.</p>`),
    };
  },
  staffSignInCode(code: string, device: string) {
    return {
      subject: `${code} is your Rosévia admin sign-in code`,
      text: `Your admin password was just entered on ${device}. To finish signing in, enter this code: ${code}. It expires in 10 minutes.

If this wasn't you, don't share the code. Change your password straight away from the admin sign-in page ("Forgot password?").`,
      html: layout("Your sign-in code", `<p>Your admin password was just entered on <strong>${esc(device)}</strong>. To finish signing in, enter this code:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:600;background:#fff;border:1px solid #e6e1d5;padding:16px;text-align:center">${code}</p>
        <p style="font-size:13px;color:#6f7468">It expires in 10 minutes. If this wasn't you, don't share the code, and change your password straight away from the admin sign-in page ("Forgot password?").</p>`),
    };
  },
  staffNewDevice(m: { who: string; device: string; when: string; self: boolean; url: string }) {
    const who = noLinks(m.who);
    const line = m.self ? `Your admin account was just signed in to on ${m.device}, ${m.when}.` : `${who} just signed in to the admin panel on a new device: ${m.device}, ${m.when}.`;
    const advice = m.self ? "If this wasn't you, change your password now. That signs out every device." : "If you don't expect this, deactivate their account from the Team page.";
    return {
      subject: m.self ? "New sign-in to your Rosévia admin account" : `${who} signed in on a new device`,
      text: `${line}

${advice} ${m.url}`,
      html: layout(m.self ? "New sign-in" : "Staff sign-in on a new device", `<p>${esc(line)}</p><p>${esc(advice)}</p>${button(m.url, m.self ? "Open admin" : "Open the Team page")}`),
    };
  },
  moneyDeleted(m: { who: string; what: string; amount: string; when: string }) {
    const who = noLinks(m.who), what = noLinks(m.what);
    return {
      subject: "A Rosévia money record was deleted",
      text: `${who} deleted ${what} (${m.amount}), ${m.when}. If you didn't agree to this, check the audit log and talk to your partner.`,
      html: layout("A money record was deleted", `<p><strong>${esc(who)}</strong> deleted ${esc(what)} (<strong>${esc(m.amount)}</strong>), ${esc(m.when)}.</p><p>If you didn't agree to this, check the audit log and talk to your partner.</p>`),
    };
  },
  ownerInvite(url: string, by: string) {
    const who = noLinks(by);
    return {
      subject: "You've been added as an owner of Rosévia",
      text: `${who} added you as a super admin (owner) of the Rosévia store. Choose your password here (valid for 7 days): ${url}

Only you can change or remove this account once it's set up.`,
      html: layout("You've been added as an owner", `<p><strong>${esc(who)}</strong> added you as a super admin (owner) of the Rosévia store. Choose your password to set up your account. The link is valid for 7 days.</p>${button(url, "Set up my account")}
        <p style="font-size:13px;color:#6f7468">Once it's set up, only you can change or remove this account.</p>`),
    };
  },
  ownerFrozen(m: { who: string; by: string; when: string; self: boolean; url: string }) {
    const who = noLinks(m.who), by = noLinks(m.by);
    const lead = m.self ? `${by} froze your admin account for safety, ${m.when}. You've been signed out everywhere.` : `${by} froze ${who}'s admin account for safety, ${m.when}.`;
    const tail = m.self ? "To unlock it, use Forgot password on the admin sign-in page and choose a new password." : "Only they can unlock it, by resetting their password.";
    return {
      subject: m.self ? "Your Rosévia admin account was frozen" : `${who}'s Rosévia admin account was frozen`,
      text: `${lead} ${tail}${m.self ? ` ${m.url}` : ""}`,
      html: layout(m.self ? "Your admin account was frozen" : "An owner account was frozen", `<p>${esc(lead)}</p><p>${esc(tail)}</p>${m.self ? button(m.url, "Unlock my account") : ""}`),
    };
  },
  ownerUnfrozen(m: { who: string; when: string }) {
    const who = noLinks(m.who);
    return {
      subject: `${who}'s Rosévia admin account was unlocked`,
      text: `${who} reset their password and unlocked their admin account, ${m.when}.`,
      html: layout("An owner account was unlocked", `<p><strong>${esc(who)}</strong> reset their password and unlocked their admin account, ${esc(m.when)}.</p>`),
    };
  },
  backupTaken(m: { who: string; when: string }) {
    return {
      subject: "A Rosévia backup was downloaded",
      text: `${noLinks(m.who)} downloaded a full backup of the store's data, ${m.when}. If you don't expect this, change your password and check the audit log.`,
      html: layout("A backup was downloaded", `<p><strong>${esc(noLinks(m.who))}</strong> downloaded a full backup of the store's data, ${esc(m.when)}.</p><p>If you don't expect this, change your password and check the audit log.</p>`),
    };
  },
  staffEmailChanged(email: string) {
    return {
      subject: "Your Rosévia admin email was changed",
      text: `Your admin sign-in email is now ${email}. If this wasn't you, contact the store owner straight away.`,
      html: layout("Your admin email was changed", `<p>Your admin sign-in email is now <strong>${esc(email)}</strong>.</p><p>If this wasn't you, contact the store owner straight away.</p>`),
    };
  },
  reset(name: string, url: string) {
    return {
      subject: "Reset your Rosévia password",
      text: `Hi ${name}, reset your password here (valid for 30 minutes): ${url}`,
      html: layout("Reset your password", `<p>Hi ${esc(name)}, click below to choose a new password. The link is valid for 30 minutes.</p>
        <p><a href="${esc(url)}" style="display:inline-block;background:#34392f;color:#fdfcf9;padding:12px 24px;text-decoration:none;border-radius:999px">Reset password</a></p>
        <p style="font-size:13px;color:#6f7468">If you didn't ask for this, no action is needed.</p>`),
    };
  },
  orderPlaced(o: { name: string; number: number; total: string; trackUrl: string; confirmed?: boolean }) {
    return {
      subject: `Order RV-${o.number} received`,
      text: `Thanks ${o.name}! We've received order RV-${o.number} (${o.total}, cash on delivery). Track it: ${o.trackUrl}`,
      html: layout(`Thank you, ${o.name}`, `<p>We've received your order <strong>RV-${o.number}</strong>. Total due on delivery: <strong>${esc(o.total)}</strong>.</p>
        <p>${o.confirmed ? "It's confirmed, and we'll email you when it's on its way." : "We'll call to confirm before dispatch."}</p>
        <p><a href="${esc(o.trackUrl)}" style="display:inline-block;background:#34392f;color:#fdfcf9;padding:12px 24px;text-decoration:none;border-radius:999px">Track your order</a></p>`),
    };
  },
  newOrder(m: { number: number; name: string; city: string; total: string; url: string; items: { name: string; size: string; color: string; quantity: number }[] }) {
    const o = { ...m, name: noLinks(m.name), city: noLinks(m.city) };
    const lines = o.items.map((i) => `${i.quantity} x ${i.name}${[i.color, i.size].filter(Boolean).length ? ` (${[i.color, i.size].filter(Boolean).join(", ")})` : ""}`);
    return {
      subject: `New order RV-${o.number}: ${o.total}`,
      text: `New order RV-${o.number} from ${o.name}, ${o.city}. Total ${o.total}, cash on delivery.\n\n${lines.join("\n")}\n\nOpen it: ${o.url}`,
      html: layout(`New order RV-${o.number}`, `<p><strong>${esc(o.name)}</strong>, ${esc(o.city)}</p>
        <ul style="padding-left:18px">${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
        <p>Total: <strong>${esc(o.total)}</strong>, cash on delivery.</p>
        <p><a href="${esc(o.url)}" style="display:inline-block;background:#34392f;color:#fdfcf9;padding:12px 24px;text-decoration:none;border-radius:999px">Open the order</a></p>`),
    };
  },
  tracking(o: { name: string; number: number; courier: string; tracking: string; courierUrl: string; trackUrl: string }) {
    const by = o.courier ? ` with ${o.courier}` : "";
    return {
      subject: `Tracking number for order RV-${o.number}`,
      text: `Hi ${o.name}, order RV-${o.number} is on its way${by}. Tracking number: ${o.tracking}. ${o.courierUrl ? `Courier page: ${o.courierUrl} ` : ""}Your order: ${o.trackUrl}`,
      html: layout("Your tracking number", `<p>Hi ${esc(o.name)}, order <strong>RV-${o.number}</strong> is on its way${esc(by)}.</p>
        <p>Tracking number: <strong>${esc(o.tracking)}</strong></p>
        ${o.courierUrl ? `<p><a href="${esc(o.courierUrl)}" style="color:#34392f">See it on the courier's website</a></p>` : ""}
        <p><a href="${esc(o.trackUrl)}" style="display:inline-block;background:#34392f;color:#fdfcf9;padding:12px 24px;text-decoration:none;border-radius:999px">View order</a></p>`),
    };
  },
  orderStatus(o: {
    name: string; number: number; status: string; trackUrl: string; shopUrl: string; reopened?: boolean;
    courier?: string; tracking?: string; courierUrl?: string; paid?: string; reason?: string; wasPaid?: string;
    items?: string[]; total?: string; delivery?: string; contact?: { email: string; phone: string };
  }) {
    const ref = `RV-${o.number}`;
    const phone = o.contact?.phone || "";
    const contactText = `\n\nQuestions? Just reply to this email${phone ? `, or call or WhatsApp us on ${phone}` : ""}.`;
    const contactHtml = `<p style="font-size:14px;color:#6f7468">Questions? Just reply to this email${phone ? `, or call or WhatsApp us on <strong style="color:#34392f">${esc(phone)}</strong>` : ""}.</p>`;
    const itemsHtml = o.items?.length
      ? `<ul style="padding-left:18px;margin:16px 0">${o.items.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>${o.total ? `<p>Total: <strong>${esc(o.total)}</strong></p>` : ""}`
      : "";
    const itemsText = o.items?.length ? `\n\n${o.items.join("\n")}${o.total ? `\nTotal: ${o.total}` : ""}` : "";
    const trackingHtml = o.tracking
      ? `<p>${o.courier ? `Courier: ${esc(o.courier)}<br>` : ""}Tracking number: <strong>${esc(o.tracking)}</strong></p>${o.courierUrl ? `<p><a href="${esc(o.courierUrl)}" style="color:#34392f">See it on the courier's website</a></p>` : ""}`
      : "";
    const reasonBox = (r: string) => `<p style="background:#fbe9e3;border-left:3px solid #c8644a;padding:12px 16px;margin:16px 0"><span style="font-size:12px;color:#6f7468;text-transform:uppercase;letter-spacing:.08em">Reason</span><br>${esc(r)}</p>`;

    const view = button(o.trackUrl, "View your order");
    let subject: string, title: string, html: string, text: string;

    switch (o.status) {
      case "CONFIRMED":
        subject = o.reopened ? `Good news: order ${ref} is back on` : `Order ${ref} is confirmed`;
        title = o.reopened ? "Your order is back on" : "Your order is confirmed";
        text = `Hi ${o.name}, ${o.reopened ? `your order ${ref} has been reopened and is confirmed again.` : `thank you! Your order ${ref} is confirmed.`} We'll arrange your flowers fresh and let you know when they're on the way.${o.delivery ? ` Delivery: ${o.delivery}.` : ""}${itemsText}\n\nView your order: ${o.trackUrl}${contactText}`;
        html = `<p>Hi ${esc(o.name)},</p><p>${o.reopened ? `Your order <strong>${ref}</strong> has been reopened and is confirmed again.` : `Thank you! Your order <strong>${ref}</strong> is confirmed.`} Our florists will arrange your flowers fresh, and we'll email you when they're on the way.</p>${o.delivery ? `<p style="color:#6f7468">Delivery: ${esc(o.delivery)}.</p>` : ""}${itemsHtml}${view}${contactHtml}`;
        break;
      case "SHIPPED":
        subject = `Your flowers are on the way: ${ref}`;
        title = "Your flowers are on the way";
        text = `Hi ${o.name}, your order ${ref} has left our studio and is on its way to you.${o.tracking ? ` ${o.courier ? `Courier: ${o.courier}. ` : ""}Tracking number: ${o.tracking}.` : ""} Please keep your phone close so the rider can reach you.\n\nView your order: ${o.trackUrl}${contactText}`;
        html = `<p>Hi ${esc(o.name)},</p><p>Your order <strong>${ref}</strong> has left our studio and is on its way to you. Please keep your phone close so the rider can reach you.</p>${trackingHtml}${view}${contactHtml}`;
        break;
      case "DELIVERED":
        subject = `Delivered: order ${ref}`;
        title = "Your flowers have arrived";
        text = `Hi ${o.name}, your order ${ref} has been delivered. We hope they bring a smile.${o.paid ? ` Payment received: ${o.paid}. This email is your receipt.` : ""}\n\nTo keep them fresh longer: trim the stems at an angle, use clean water and change it every two days, and keep them out of direct sun.\n\nView your order: ${o.trackUrl}${contactText}`;
        html = `<p>Hi ${esc(o.name)},</p><p>Your order <strong>${ref}</strong> has been delivered. We hope they bring a smile.</p>${o.paid ? `<p>Payment received: <strong>${esc(o.paid)}</strong>. This email is your receipt.</p>` : ""}
          <p style="background:#eef4e6;padding:12px 16px;font-size:14px"><strong>Keep them fresh longer:</strong> trim the stems at an angle, use clean water and change it every two days, and keep them out of direct sun.</p>${view}${contactHtml}`;
        break;
      case "CANCELLED": {
        const asked = customerAsked(o.reason ?? "");
        const next = cancelNextStep(o.reason ?? "");
        const money = o.wasPaid
          ? `You had already paid ${o.wasPaid}. We'll contact you to arrange your refund.`
          : "You haven't been charged anything, as the order was cash on delivery.";
        subject = `Order ${ref} has been cancelled`;
        title = "Your order has been cancelled";
        const lead = asked ? `your order ${ref} has been cancelled, as you asked.` : `we're sorry, but your order ${ref} has been cancelled.`;
        text = `Hi ${o.name}, ${lead}${o.reason ? `\n\nReason: ${o.reason}` : ""}\n\n${next}\n\n${money}${itemsText}${contactText}\n\nShop again: ${o.shopUrl}`;
        html = `<p>Hi ${esc(o.name)},</p><p>${asked ? `Your order <strong>${ref}</strong> has been cancelled, as you asked.` : `We're sorry, but your order <strong>${ref}</strong> has been cancelled.`}</p>${o.reason ? reasonBox(o.reason) : ""}<p>${esc(next)}</p><p>${esc(money)}</p>${itemsHtml}
          ${button(o.shopUrl, "Shop again")}${contactHtml}`;
        break;
      }
      default:
        // Reopened but still waiting to be confirmed
        subject = `Order ${ref} has been reopened`;
        title = "Your order has been reopened";
        text = `Hi ${o.name}, your order ${ref} has been reopened. We'll be in touch to confirm it shortly.\n\nView your order: ${o.trackUrl}${contactText}`;
        html = `<p>Hi ${esc(o.name)},</p><p>Your order <strong>${ref}</strong> has been reopened. We'll be in touch to confirm it shortly.</p>${itemsHtml}${view}${contactHtml}`;
    }
    return { subject, text, html: layout(title, html), replyTo: o.contact?.email || undefined };
  },
};

export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** "4 Dec 2026, 2:15 pm", in Pakistan time, for emails. */
export const emailTime = (d = new Date()) => d.toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) + " (Pakistan time)";
