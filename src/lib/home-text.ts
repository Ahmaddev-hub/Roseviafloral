// Every fixed line of text on the homepage and in the footer, editable under Admin > Homepage.
// Shared by the store, the admin form and the save action, so the three can't drift apart.

type Line = { label: string; text: string; max: number; long?: boolean; /** May be left empty to hide it */ optional?: boolean; /** A page on this site */ link?: boolean; /** May also be a full https:// web address */ web?: boolean };

const line = (label: string, text: string, max = 80, extra: Partial<Line> = {}): Line => ({ label, text, max, ...extra });

const sections = [
  {
    title: "Google and sharing",
    desc: "How your store shows up in Google results and when a link is shared on WhatsApp or Facebook.",
    lines: {
      siteTagline: line("Tagline", "Where flowers speak love", 70),
      siteDescription: line("Description", "Fresh bouquets, flower arrangements, wedding flowers and gifts from Rosévia. Same-day delivery in Lahore and cash on delivery across Pakistan.", 200, { long: true }),
      shopDescription: line("Shop page description", "Bouquets, arrangements in vases and boxes, plants, wedding flowers and gift sets. Made fresh to order, with cash on delivery.", 200, { long: true }),
    },
  },
  {
    title: "Product, search and checkout",
    desc: "Small notes shown on every product page, in search and at checkout. In the product notes, {deliveryTime} and {returnDays} are filled in from Settings.",
    lines: {
      productFit: line("Size note", "Classic is the bouquet as pictured. Deluxe and Grand add more stems for a fuller look.", 300, { long: true, optional: true }),
      productDelivery: line("Delivery & exchange note", "Delivered {deliveryTime}, with a handwritten card. Cash on delivery available. Flowers are seasonal, so we may swap a stem for one of the same colour and value. Not happy with your flowers? Tell us within {returnDays} day and we'll put it right.", 400, { long: true, optional: true }),
      searchHint: line("Search box hint", "Search roses, lilies, bouquets…", 60),
      searchIdeas: line("Search suggestions", "Roses, Tulips, Lilies, Orchids, Birthday, Anniversary", 200, { optional: true }),
      checkoutNote: line("Checkout note", "We'll call to confirm your order and the delivery time before your flowers leave the studio.", 160, { optional: true }),
    },
  },
  {
    title: "WhatsApp messages to customers",
    desc: "Ready-made messages for the WhatsApp buttons on each order in Admin > Orders. You can still change them in WhatsApp before sending. Filled in for you: {name} {orderNumber} {total} {items} {address} {city} {storeName} {courier} {trackingNumber} {trackingLink} {reason}.",
    lines: {
      waConfirm: line("Confirm order message", "Hi {name}, thank you for your order {orderNumber} from {storeName}. {items}. Total {total}, cash on delivery, to {address}, {city}. Please reply YES to confirm and we'll start arranging your flowers.", 600, { long: true }),
      waShipped: line("Order sent message", "Hi {name}, your {storeName} order {orderNumber} is on its way with {courier}. Tracking number: {trackingNumber}. Track it here: {trackingLink}", 600, { long: true }),
      waCancelled: line("Order cancelled message", "Hi {name}, we're sorry, your {storeName} order {orderNumber} has been cancelled. Reason: {reason}. You haven't been charged. If you'd like to order again or have any questions, just reply here.", 600, { long: true }),
    },
  },
  {
    title: "Menu",
    desc: "The words in the top menu and the phone menu. Your categories are listed automatically: hide or reorder them under Categories.",
    lines: {
      menuShopAll: line("Shop everything link", "Shop all", 30),
      menuSale: line("Sale link", "Sale", 30, { optional: true }),
      menuAccount: line("Sign in link (phone menu)", "Sign in / Register", 40),
      menuTrack: line("Track order link (phone menu)", "Track an order", 40, { optional: true }),
      menuHelp: line("Help link (phone menu)", "Help & contact", 40, { optional: true }),
      menuHome: line("Home link (top menu)", "Home", 30),
      menuContact: line("Contact link (top menu)", "Contact", 30),
      menuCall: line("Small text above the phone number", "Call us", 30, { optional: true }),
      menuCart: line("Small text above the cart count", "Your cart", 30, { optional: true }),
    },
  },
  {
    title: "Size section",
    desc: "The dark block where visitors pick a size.",
    lines: {
      sizeTitle: line("Heading", "Shop by size"),
      sizeText: line("Text", "Tap a size to see every bouquet that comes in it.", 200, { long: true, optional: true }),
      sizeLink: line("Link text", "How our sizes compare", 40, { optional: true }),
      sizeLinkHref: line("Link goes to", "/size-guide", 200, { link: true }),
      sizeBras: line("First sizes label", "Bouquets", 40),
      sizeLetters: line("Other sizes label", "Arrangements", 40),
    },
  },
  {
    title: "Categories",
    desc: "The row of category pictures.",
    lines: {
      catEyebrow: line("Small text above the heading", "Collections", 40, { optional: true }),
      catTitle: line("Heading", "Flowers for every moment"),
      catButton: line("Button on each picture", "Shop now", 30),
      catLink: line("Link text", "View everything", 40, { optional: true }),
      catLinkHref: line("Link goes to", "/shop", 200, { link: true }),
    },
  },
  {
    title: "Featured products",
    desc: "The heading and link above your featured products.",
    lines: {
      bestEyebrow: line("Small text above the heading", "Bestsellers", 40, { optional: true }),
      bestTitle: line("Heading", "Our most loved bouquets"),
      bestLink: line("Link text", "Shop all flowers", 40, { optional: true }),
      bestLinkHref: line("Link goes to", "/shop?sort=featured", 200, { link: true }),
    },
  },
  {
    title: "Story",
    desc: "The heading with three short points.",
    lines: {
      storyEyebrow: line("Small text above the heading", "Our promise", 40, { optional: true }),
      storyTitle: line("Heading", "Every stem chosen by hand, every bouquet made to order.", 120),
      story1Title: line("Point 1 title", "Fresh every morning", 60, { optional: true }),
      story1Text: line("Point 1 text", "We buy from the flower market at dawn and only make up your bouquet once you order.", 240, { long: true, optional: true }),
      story2Title: line("Point 2 title", "Arranged by florists", 60, { optional: true }),
      story2Text: line("Point 2 text", "Each piece is hand-tied by our florists, wrapped with care and finished with your own message.", 240, { long: true, optional: true }),
      story3Title: line("Point 3 title", "At the door, on time", 60, { optional: true }),
      story3Text: line("Point 3 text", "Same-day delivery across Lahore, with a call before we arrive and cash on delivery.", 240, { long: true, optional: true }),
    },
  },
  {
    title: "Reviews and new products",
    desc: "Headings near the bottom of the page.",
    lines: {
      reviewEyebrow: line("Small text above the reviews heading", "Kind words", 40, { optional: true }),
      reviewTitle: line("Reviews heading", "What our customers say"),
      newEyebrow: line("Small text above the new products heading", "New in", 40, { optional: true }),
      newTitle: line("New products heading", "Fresh this week"),
      newLink: line("Link text", "See what's new", 40, { optional: true }),
      newLinkHref: line("Link goes to", "/shop?sort=new", 200, { link: true }),
    },
  },
  {
    title: "Footer",
    desc: "The dark area at the bottom of every page. Your phone, email and address are in Settings.",
    lines: {
      footerText: line("About text", "Rosévia Floral Boutique: fresh bouquets, roses, flower boxes and wedding flowers, delivered with a handwritten note. Where flowers speak love.", 200, { long: true, optional: true }),
      newsTitle: line("Newsletter heading", "Seasonal flowers and offers, now and then", 100),
      newsButton: line("Newsletter button", "Subscribe", 30),
      newsNote: line("Newsletter small text", "One or two emails a month. Unsubscribe anytime.", 120, { optional: true }),
      footerShopTitle: line("Shop column heading", "Shop", 40),
      footerHelpTitle: line("Help column heading", "Help", 40),
      footerContactTitle: line("Contact column heading", "Contact", 40),
      footerHours: line("Opening hours", "Every day, 9am to 9pm", 60, { optional: true }),
      footerCopyright: line("Copyright text", "All rights reserved.", 80, { optional: true }),
      footerNote: line("Bottom note", "Same-day delivery in Lahore", 60, { optional: true }),
    },
  },
  {
    title: "Footer help links",
    desc: "The links under the Help heading. Leave a link's text empty to hide it. The Shop column always lists your categories.",
    lines: {
      help1: line("Link 1 text", "Track your order", 40, { optional: true }),
      help1Href: line("Link 1 goes to", "/track", 200, { link: true, web: true }),
      help2: line("Link 2 text", "Flower care", 40, { optional: true }),
      help2Href: line("Link 2 goes to", "/size-guide", 200, { link: true, web: true }),
      help3: line("Link 3 text", "Delivery", 40, { optional: true }),
      help3Href: line("Link 3 goes to", "/policies/shipping", 200, { link: true, web: true }),
      help4: line("Link 4 text", "Freshness promise", 40, { optional: true }),
      help4Href: line("Link 4 goes to", "/policies/returns", 200, { link: true, web: true }),
      help5: line("Link 5 text", "Contact us", 40, { optional: true }),
      help5Href: line("Link 5 goes to", "/support", 200, { link: true, web: true }),
      help6: line("Link 6 text", "", 40, { optional: true }),
      help6Href: line("Link 6 goes to", "/shop", 200, { link: true, web: true }),
    },
  },
  {
    title: "Footer social links",
    desc: "An extra column for Instagram, Facebook, TikTok or WhatsApp. It only shows once at least one link has text.",
    lines: {
      socialTitle: line("Column heading", "Follow us", 40),
      social1: line("Link 1 text", "", 40, { optional: true }),
      social1Href: line("Link 1 goes to", "/", 200, { link: true, web: true }),
      social2: line("Link 2 text", "", 40, { optional: true }),
      social2Href: line("Link 2 goes to", "/", 200, { link: true, web: true }),
      social3: line("Link 3 text", "", 40, { optional: true }),
      social3Href: line("Link 3 goes to", "/", 200, { link: true, web: true }),
      social4: line("Link 4 text", "", 40, { optional: true }),
      social4Href: line("Link 4 goes to", "/", 200, { link: true, web: true }),
    },
  },
  {
    title: "Footer bottom links",
    desc: "The small links in the very bottom row. Leave a link's text empty to hide it.",
    lines: {
      legal1: line("Link 1 text", "Privacy", 40, { optional: true }),
      legal1Href: line("Link 1 goes to", "/policies/privacy", 200, { link: true, web: true }),
      legal2: line("Link 2 text", "Terms", 40, { optional: true }),
      legal2Href: line("Link 2 goes to", "/policies/terms", 200, { link: true, web: true }),
      legal3: line("Link 3 text", "", 40, { optional: true }),
      legal3Href: line("Link 3 goes to", "/shop", 200, { link: true, web: true }),
    },
  },
] satisfies { title: string; desc: string; lines: Record<string, Line> }[];

export const TEXT_SECTIONS = sections as unknown as { title: string; desc: string; lines: Record<string, Line> }[];

export const TEXT_LINES: [string, Line][] = TEXT_SECTIONS.flatMap((s) => Object.entries(s.lines));

type KeysOf<T> = T extends { lines: infer L } ? keyof L : never;
export type TextKey = KeysOf<(typeof sections)[number]>;
export type HomeText = Record<TextKey, string>;

/** Saved text over the defaults. Lines that can't be empty fall back to the default. */
export function homeText(saved: Partial<Record<string, string>> = {}): HomeText {
  return Object.fromEntries(
    TEXT_LINES.map(([key, l]) => {
      const v = saved[key];
      return [key, typeof v === "string" && (v || l.optional) ? v : l.text];
    })
  ) as HomeText;
}
