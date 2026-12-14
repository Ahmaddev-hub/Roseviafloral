import { db } from "./db";
import type { Deal } from "./pricing";
import { homeText, type HomeText } from "./home-text";
import { parseJSON } from "./utils";

export type StoreSettings = {
  storeName: string;
  currency: string;
  shippingFee: number;
  freeShippingOver: number;
  contactEmail: string;
  contactPhone: string;
  lowStockThreshold: number;
  businessAddress: string;
  returnDays: number;
  deliveryTime: string;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Rosévia",
  currency: "Rs.",
  shippingFee: 250,
  freeShippingOver: 5000,
  contactEmail: "hello@rosevia.com",
  contactPhone: "+92 300 0000000",
  lowStockThreshold: 5,
  businessAddress: "Lahore, Pakistan",
  returnDays: 1,
  deliveryTime: "the same day in Lahore, 1–2 days elsewhere",
};

const NUMERIC: (keyof StoreSettings)[] = ["shippingFee", "freeShippingOver", "lowStockThreshold", "returnDays"];

export async function getSettings(): Promise<StoreSettings> {
  const rows = await db.setting.findMany({ where: { key: { in: Object.keys(DEFAULT_SETTINGS) } } });
  const out = { ...DEFAULT_SETTINGS } as Record<string, string | number>;
  for (const r of rows) out[r.key] = NUMERIC.includes(r.key as keyof StoreSettings) ? Number(r.value) || 0 : r.value;
  return out as StoreSettings;
}

/* ---------- Storefront content (Aura's "Homepage & Essentials") ---------- */

export type Banner = { eyebrow: string; title: string; desc: string; image: string; href: string; button: string };

export type Storefront = {
  promoBar: { show: boolean; text: string; code: string };
  hero: { headline: string; desc: string; ctaText: string; ctaHref: string; secondaryText: string; secondaryHref: string; image: string; imageAlt: string };
  banners: Banner[];
  showBanners: boolean;
  deal: Deal;
  trust: string[];
  /** The size band: hide it, turn off the moving fabric, or pick the sizes by hand (empty = from stock) */
  sizeRun: { show: boolean; satin: boolean; bras: string; letters: string };
  /** The chat button in the corner of the store; number in international form, digits only */
  whatsapp: { show: boolean; number: string; message: string };
  dealButton: string;
  text: HomeText;
};

export const DEFAULT_STOREFRONT: Storefront = {
  promoBar: { show: true, text: "Free same-day delivery in Lahore on orders over Rs. 5,000", code: "" },
  hero: {
    headline: "Flowers that say it for you.",
    desc: "Hand-tied bouquets, garden-style arrangements and gifts, made fresh every morning and delivered to the door the same day.",
    ctaText: "Shop bouquets",
    ctaHref: "/shop",
    secondaryText: "Wedding flowers",
    secondaryHref: "/shop?category=weddings",
    image: "",
    imageAlt: "",
  },
  banners: [
    { eyebrow: "Use code WELCOME10", title: "10% off your first bouquet", desc: "Create an account and save on your first order.", image: "/ph/bouquet?bg=FBE9E3&fg=E98F78", href: "/account/register", button: "Create account" },
    { eyebrow: "For the big day", title: "Wedding flowers", desc: "Bridal bouquets, stage décor and buttonholes, planned with you.", image: "/ph/wreath?bg=EEF4E6&fg=8FB36D", href: "/shop?category=weddings", button: "Plan your flowers" },
  ],
  showBanners: true,
  deal: { active: false, productId: "", price: 0, endsAt: "", title: "Deal of the day" },
  trust: ["Same-day delivery in Lahore", "Fresh from the market every morning", "Cash on delivery", "A handwritten card with every order"],
  sizeRun: { show: false, satin: false, bras: "", letters: "" },
  whatsapp: { show: false, number: "", message: "Hi! I'd like to order some flowers." },
  dealButton: "Shop the deal",
  text: homeText(),
};

export async function getStorefront(): Promise<Storefront> {
  const row = await db.setting.findUnique({ where: { key: "storefront" } });
  const saved = parseJSON<Partial<Storefront>>(row?.value, {});
  // Older saves kept the headline in two parts, with the ending fixed in the page
  const old = saved.hero as { title?: string; highlight?: string; headline?: string } | undefined;
  const headline = old?.headline || (old?.title ? [old.title, old.highlight, "to you."].filter(Boolean).join(" ") : DEFAULT_STOREFRONT.hero.headline);
  return {
    ...DEFAULT_STOREFRONT,
    ...saved,
    promoBar: { ...DEFAULT_STOREFRONT.promoBar, ...saved.promoBar },
    hero: { ...DEFAULT_STOREFRONT.hero, ...saved.hero, headline },
    text: homeText(saved.text),
    deal: { ...DEFAULT_STOREFRONT.deal, ...saved.deal },
    sizeRun: { ...DEFAULT_STOREFRONT.sizeRun, ...saved.sizeRun },
    whatsapp: { ...DEFAULT_STOREFRONT.whatsapp, ...saved.whatsapp },
  };
}

/* ---------- Partner equity config ---------- */

export type SplitModel = "CAPITAL" | "EQUAL" | "CUSTOM";

export async function getSplitModel(): Promise<SplitModel> {
  const row = await db.setting.findUnique({ where: { key: "splitModel" } });
  return (row?.value as SplitModel) || "CAPITAL";
}
