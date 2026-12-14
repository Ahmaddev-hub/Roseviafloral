// The help page and the four policy pages, editable under Admin > Pages.
// Words in {curly brackets} are filled in from Settings, so a new phone number shows up everywhere.

import { db } from "./db";
import { formatPrice, isLocalPath, isWebUrl, parseJSON } from "./utils";
import type { StoreSettings } from "./settings";

export type QA = { q: string; a: string };
export type QuickLink = { label: string; href: string };
export type PolicySection = { title: string; text: string };
export type Policy = { title: string; sections: PolicySection[] };
/** A size guide part: text, plus an optional table typed as lines with cells split by | (first line is the header) */
export type GuideSection = { title: string; text: string; table: string };
export const POLICY_KEYS = ["shipping", "returns", "privacy", "terms"] as const;
export type PolicyKey = (typeof POLICY_KEYS)[number];

export type Pages = {
  help: { title: string; intro: string; hours: string; links: QuickLink[]; faqTitle: string; faq: QA[]; topics: string[] };
  policies: Record<PolicyKey, Policy>;
  sizeGuide: { title: string; intro: string; sections: GuideSection[] };
};

export const LIMITS = { title: 80, intro: 300, hours: 80, q: 150, a: 1000, label: 30, href: 200, sectionTitle: 80, text: 1500, items: 15, links: 6, topic: 40, topics: 10, table: 4000 };

export const PLACEHOLDERS: [string, string][] = [
  ["{storeName}", "your store name"],
  ["{email}", "your contact email"],
  ["{phone}", "your phone number"],
  ["{address}", "your address"],
  ["{deliveryTime}", "your delivery time"],
  ["{deliveryCharges}", "your delivery charges sentence"],
  ["{returnDays}", "your exchange days"],
];

const sec = (title: string, text: string): PolicySection => ({ title, text });

export const DEFAULT_PAGES: Pages = {
  help: {
    title: "How can we help?",
    intro: "",
    hours: "Every day, 9am to 9pm",
    links: [
      { label: "Track an order", href: "/track" },
      { label: "Flower care", href: "/size-guide" },
      { label: "Freshness promise", href: "/policies/returns" },
    ],
    faqTitle: "Common questions",
    faq: [
      { q: "Can you deliver today?", a: "Yes, in Lahore. Order before 4pm for same-day delivery. Other cities usually receive flowers in 1–2 days." },
      { q: "Can I choose a delivery time?", a: "Add your preferred time in the order notes and we'll call to confirm it. Morning, afternoon and evening slots are usually available." },
      { q: "Will my bouquet look exactly like the picture?", a: "Very close. Flowers are seasonal, so now and then we swap a stem for one of the same colour, style and value." },
      { q: "Can I add a personal message?", a: "Of course. Write it in the order notes and we'll handwrite it on a card tucked into the bouquet." },
      { q: "Do you do wedding and event flowers?", a: "Yes: bridal bouquets, stage and table décor and buttonholes. Send us a message with your date and ideas." },
    ],
    topics: ["Order question", "Delivery time", "Wedding or event", "Custom bouquet", "Something wasn't right", "Something else"],
  },
  sizeGuide: {
    title: "Sizes & flower care",
    intro: "Most bouquets come in three sizes. The pictures show the Classic size unless the description says otherwise.",
    sections: [
      {
        title: "Bouquet sizes",
        text: "Stem counts are a guide: big blooms like hydrangeas and peonies fill more space, so those bouquets use fewer stems.",
        table: `Size | Roughly | Height | Good for
Classic | 10–12 stems | 35–40 cm | A thoughtful hello, a desk or a bedside table
Deluxe | 18–20 stems | 40–45 cm | Birthdays, anniversaries and thank-yous
Grand | 30+ stems | 50–55 cm | Big moments and grand gestures`,
      },
      {
        title: "Keeping your flowers fresh",
        text: `1. Trim 2–3 cm off each stem at an angle before you put them in water.
2. Use a clean vase with fresh, cool water and the flower food in your bouquet.
3. Remove any leaves that sit below the water line.
4. Change the water every two days and trim the stems again.
5. Keep flowers away from direct sun, heaters and fruit bowls.`,
        table: "",
      },
    ],
  },
  policies: {
    shipping: {
      title: "Delivery",
      sections: [
        sec("Delivery times", "Flowers are delivered {deliveryTime}. Order before 4pm for same-day delivery in Lahore."),
        sec("Delivery charges", "{deliveryCharges}"),
        sec("Delivered with care", "Bouquets travel upright in a water pack so they arrive fresh, with your handwritten card."),
        sec("Cash on delivery", "Pay in cash when your flowers arrive. We call to confirm every order and the delivery time."),
        sec("If no one is home", "We'll call the recipient. If we can't reach them, we'll call you to arrange the best time or a safe place."),
      ],
    },
    returns: {
      title: "Freshness promise",
      sections: [
        sec("Our promise", "Your flowers should arrive fresh and look lovely for days. If they don't, tell us within {returnDays} day of delivery."),
        sec("How to tell us", "Send a photo to {email} or {phone} with your order number. We'll replace the bouquet or refund you."),
        sec("Seasonal swaps", "If a flower is out of season we may swap it for one of the same colour, style and value. This isn't a fault."),
        sec("Changing an order", "You can change or cancel an order free of charge until we start arranging it. Call us as soon as you can."),
        sec("Refunds", "Refunds go to your bank account or mobile wallet within 7 working days."),
      ],
    },
    privacy: {
      title: "Privacy policy",
      sections: [
        sec("What we collect", "Your name, contact details and delivery address when you order or create an account, plus your order history."),
        sec("Why we use it", "Only to process and deliver orders, provide support, and, if you opt in, send you news about seasonal flowers."),
        sec("Review requests and bag reminders", "After a delivery we may ask for a review. If you're signed in and leave something in your bag, we may remind you. We only store that your bag isn't empty, not what's in it. Every one of these emails has a link to stop them."),
        sec("Visit statistics", "We count page visits with Vercel Web Analytics to see which products people look at. It uses no cookies and doesn't identify you, and your account, order and tracking pages are never counted."),
        sec("What we never do", "We never sell your data. Your card message is only seen by our florists and the person you send it to."),
        sec("Security", "Passwords are hashed, sessions use secure HTTP-only cookies, and admin access is role-restricted and logged."),
        sec("Your rights", "Email {email} to access, correct or delete your personal data."),
      ],
    },
    terms: {
      title: "Terms of service",
      sections: [
        sec("Orders", "An order is confirmed once we verify it by phone. We may cancel orders we can't confirm or that appear fraudulent."),
        sec("Pricing", "Prices are in Pakistani Rupees and include applicable taxes. If a price is shown in error, we'll contact you before dispatch."),
        sec("Discount codes", "Codes have their own conditions (minimum order, expiry, one use per customer) and can't be exchanged for cash."),
        sec("Accounts", "Keep your password private. We may suspend accounts that misuse the store or our staff."),
        sec("Contact", "{storeName}, {address}. {email}."),
      ],
    },
  },
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "");
const list = <T>(v: unknown, max: number, each: (x: Record<string, unknown>) => T | null): T[] =>
  (Array.isArray(v) ? v : []).slice(0, max).map((x) => (x && typeof x === "object" ? each(x as Record<string, unknown>) : null)).filter((x): x is T => x !== null);

/** Turns anything saved (or sent from the admin form) into safe, size-limited page content. */
export function cleanPages(raw: unknown): Pages {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof Pages, Record<string, unknown>>>;
  const h = r.help ?? {};
  const d = DEFAULT_PAGES;
  const help: Pages["help"] = {
    title: str(h.title, LIMITS.title) || d.help.title,
    intro: str(h.intro, LIMITS.intro),
    hours: "hours" in h ? str(h.hours, LIMITS.hours) : d.help.hours,
    faqTitle: str(h.faqTitle, LIMITS.title) || d.help.faqTitle,
    links: "links" in h ? list(h.links, LIMITS.links, (x) => {
      const label = str(x.label, LIMITS.label);
      const href = str(x.href, LIMITS.href);
      return label && (isLocalPath(href) || isWebUrl(href)) ? { label, href } : null;
    }) : d.help.links,
    faq: "faq" in h ? list(h.faq, LIMITS.items, (x) => {
      const q = str(x.q, LIMITS.q);
      return q ? { q, a: str(x.a, LIMITS.a) } : null;
    }) : d.help.faq,
    topics: "topics" in h
      ? [...new Set((Array.isArray(h.topics) ? h.topics : []).map((t) => str(t, LIMITS.topic).replace(/\s+/g, " ")).filter(Boolean))].slice(0, LIMITS.topics)
      : d.help.topics,
  };
  if (!help.topics.length) help.topics = d.help.topics;
  const saved = (r.policies ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const policies = Object.fromEntries(POLICY_KEYS.map((k) => {
    const p = saved[k];
    if (!p || typeof p !== "object") return [k, d.policies[k]];
    return [k, {
      title: str(p.title, LIMITS.title) || d.policies[k].title,
      sections: list(p.sections, LIMITS.items, (x) => {
        const title = str(x.title, LIMITS.sectionTitle);
        const text = str(x.text, LIMITS.text);
        return title || text ? { title, text } : null;
      }),
    }];
  })) as Record<PolicyKey, Policy>;
  const g = (r.sizeGuide ?? null) as Record<string, unknown> | null;
  const sizeGuide: Pages["sizeGuide"] = g && typeof g === "object"
    ? {
        title: str(g.title, LIMITS.title) || d.sizeGuide.title,
        intro: str(g.intro, LIMITS.intro),
        sections: list(g.sections, LIMITS.items, (x) => {
          const title = str(x.title, LIMITS.sectionTitle);
          const text = str(x.text, LIMITS.text);
          const table = str(x.table, LIMITS.table);
          return title || text || table ? { title, text, table } : null;
        }),
      }
    : d.sizeGuide;
  return { help, policies, sizeGuide };
}

/** Splits a typed table into rows of cells: one row per line, cells split by | */
export function tableRows(table: string): string[][] {
  return table.split(/\r?\n/).map((line) => line.split("|").map((c) => c.trim())).filter((r) => r.some(Boolean)).slice(0, 40).map((r) => r.slice(0, 8));
}

export async function getPages(): Promise<Pages> {
  const row = await db.setting.findUnique({ where: { key: "pages" } });
  return cleanPages(parseJSON(row?.value, {}));
}

/** Swaps {email} and friends for the real values from Settings. */
export function fillIn(text: string, s: StoreSettings): string {
  const charges = !s.shippingFee
    ? "Delivery is free on every order."
    : `Delivery is ${formatPrice(s.shippingFee, s.currency)} per order${s.freeShippingOver ? ` and free on orders over ${formatPrice(s.freeShippingOver, s.currency)}` : ""}.`;
  const values: Record<string, string> = {
    "{storeName}": s.storeName,
    "{email}": s.contactEmail,
    "{phone}": s.contactPhone,
    "{address}": s.businessAddress,
    "{deliveryTime}": s.deliveryTime,
    "{deliveryCharges}": charges,
    "{returnDays}": String(s.returnDays),
  };
  return text.replace(/\{[a-zA-Z]+\}/g, (m) => values[m] ?? m);
}
