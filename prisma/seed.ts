import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { staffPasswordError } from "../src/lib/security";

const db = new PrismaClient();

const ph = (kind: string, bg: string, fg: string) => `/ph/${kind}?bg=${bg}&fg=${fg}`;

const categories = [
  { name: "Bouquets", slug: "bouquets", description: "Hand-tied bouquets, wrapped and ready to give.", kind: "bouquet", bg: "FBE9E3", fg: "E98F78" },
  { name: "Roses", slug: "roses", description: "Classic roses by the dozen, in every colour.", kind: "rose", bg: "F7E1E1", fg: "C9485B" },
  { name: "Arrangements", slug: "arrangements", description: "Garden-style flowers arranged in a vase.", kind: "vase", bg: "EEF4E6", fg: "F2B8A6" },
  { name: "Flower Boxes", slug: "boxes", description: "Blooms set in a keepsake hat box.", kind: "box", bg: "F3EDF6", fg: "B48CC4" },
  { name: "Plants", slug: "plants", description: "Easy indoor plants that last and last.", kind: "plant", bg: "EAF1E3", fg: "F4D35E" },
  { name: "Weddings", slug: "weddings", description: "Bridal bouquets, wreaths and décor for the big day.", kind: "wreath", bg: "F6F2EA", fg: "F2C4B5" },
];

const C = {
  red: { name: "Red", hex: "#C9485B" },
  pink: { name: "Pink", hex: "#EFA3B5" },
  blush: { name: "Blush", hex: "#F6CFC4" },
  peach: { name: "Peach", hex: "#F2A88F" },
  white: { name: "White", hex: "#F7F4EC" },
  yellow: { name: "Yellow", hex: "#F4D35E" },
  lilac: { name: "Lilac", hex: "#B48CC4" },
  mixed: { name: "Mixed", hex: "#E98F78" },
};

const BOUQUET = "Classic,Deluxe,Grand";
const ONE = "One Size";

type P = {
  name: string;
  cat: string;
  price: number;
  compareAt?: number;
  sizes: string;
  colors: { name: string; hex: string }[];
  imgs: [string, string, string][];
  description: string;
  details: string[];
  featured?: boolean;
  stock?: number;
};

const products: P[] = [
  { name: "Blush Garden Bouquet", cat: "bouquets", price: 4490, sizes: BOUQUET, colors: [C.blush, C.peach], imgs: [["bouquet", "FBE9E3", "F2B8A6"], ["bouquet", "FDF0EA", "F2A88F"]], description: "Soft pink roses, spray roses and lisianthus with fresh eucalyptus, hand-tied and wrapped in kraft paper.", details: ["Roses, spray roses, lisianthus, eucalyptus", "Wrapped with a water pack", "Handwritten card included"], featured: true },
  { name: "Sunny Morning Bouquet", cat: "bouquets", price: 3290, sizes: BOUQUET, colors: [C.yellow], imgs: [["bouquet", "FBF4DC", "F4D35E"]], description: "Yellow roses, chrysanthemums and solidago: a bright hello for birthdays and new beginnings.", details: ["Roses, chrysanthemums, solidago", "Lasts 5–7 days with care"], featured: true },
  { name: "Peach Whisper Bouquet", cat: "bouquets", price: 3990, compareAt: 4590, sizes: BOUQUET, colors: [C.peach], imgs: [["bouquet", "FBE9E3", "F2A88F"]], description: "Peach roses and carnations with ruscus and baby's breath, tied with a satin ribbon.", details: ["Roses, carnations, baby's breath", "Satin ribbon finish"] },
  { name: "Lilac Dream Bouquet", cat: "bouquets", price: 4290, sizes: BOUQUET, colors: [C.lilac, C.white], imgs: [["bouquet", "F3EDF6", "B48CC4"], ["bouquet", "F6F2EA", "E9E2F0"]], description: "Lilac stock, purple lisianthus and white roses for a calm, romantic mix.", details: ["Stock, lisianthus, roses", "Scented"], featured: true },
  { name: "Wildflower Mix", cat: "bouquets", price: 2890, sizes: BOUQUET, colors: [C.mixed], imgs: [["tulips", "EEF4E6", "E98F78"]], description: "A loose, just-picked mix of seasonal flowers in cheerful colours.", details: ["Seasonal flowers, picked daily", "Every bouquet is a little different"] },

  { name: "Dozen Red Roses", cat: "roses", price: 3490, sizes: "12 stems,24 stems,50 stems", colors: [C.red], imgs: [["rose", "F7E1E1", "C9485B"]], description: "Twelve long-stemmed red roses with greenery. The classic way to say it.", details: ["Long-stemmed premium roses", "Wrapped with a water pack"], featured: true },
  { name: "Pink Rose Bunch", cat: "roses", price: 3290, sizes: "12 stems,24 stems,50 stems", colors: [C.pink], imgs: [["rose", "FBE7EC", "EFA3B5"]], description: "Sweet pink roses, tied simply so the flowers do the talking.", details: ["Premium roses", "Lasts 6–8 days with care"] },
  { name: "White Rose Elegance", cat: "roses", price: 3690, sizes: "12 stems,24 stems,50 stems", colors: [C.white], imgs: [["rose", "F6F2EA", "EDE6D6"]], description: "Pure white roses with fresh eucalyptus: elegant for sympathy, weddings or just because.", details: ["Premium white roses", "Eucalyptus greenery"] },
  { name: "Rainbow Roses", cat: "roses", price: 3990, sizes: "12 stems,24 stems", colors: [C.mixed], imgs: [["rose", "FBF4DC", "E98F78"]], description: "A dozen roses in every colour we have today.", details: ["Mixed colours", "Great for birthdays"] },

  { name: "Garden Vase Arrangement", cat: "arrangements", price: 5490, sizes: BOUQUET, colors: [C.blush, C.white], imgs: [["vase", "EEF4E6", "F2B8A6"], ["vase", "F6F2EA", "EDE6D6"]], description: "Roses, hydrangea and seasonal blooms arranged loosely in a glass vase. No need for the recipient to find one.", details: ["Glass vase included", "Arrives ready to display"], featured: true },
  { name: "Orchid Table Piece", cat: "arrangements", price: 6990, sizes: ONE, colors: [C.white, C.lilac], imgs: [["vase", "F3EDF6", "E9E2F0"], ["vase", "F3EDF6", "B48CC4"]], description: "Two stems of phalaenopsis orchid in a ceramic pot, finished with moss.", details: ["Lasts weeks", "Ceramic pot included"] },
  { name: "Sunflower Jar", cat: "arrangements", price: 2990, sizes: BOUQUET, colors: [C.yellow], imgs: [["vase", "FBF4DC", "F4D35E"]], description: "Sunflowers and greenery in a rustic jar, as bright as a summer afternoon.", details: ["Glass jar included"] },

  { name: "Rose Hat Box", cat: "boxes", price: 6490, compareAt: 7290, sizes: "Small,Medium,Large", colors: [C.red, C.pink, C.white], imgs: [["box", "F7E1E1", "C9485B"], ["box", "FBE7EC", "EFA3B5"], ["box", "F6F2EA", "EDE6D6"]], description: "Fresh roses set tightly in a round keepsake hat box. Ready to give, no vase needed.", details: ["Keepsake box", "Floral foam keeps roses fresh", "Add a message on the lid card"], featured: true },
  { name: "Pastel Flower Box", cat: "boxes", price: 5490, sizes: "Small,Medium,Large", colors: [C.lilac, C.blush], imgs: [["box", "F3EDF6", "B48CC4"], ["box", "FBE9E3", "F6CFC4"]], description: "Mixed pastel blooms in a lidded box: lisianthus, spray roses and carnations.", details: ["Keepsake box", "Mixed seasonal flowers"] },
  { name: "Heart Rose Box", cat: "boxes", price: 8990, sizes: ONE, colors: [C.red], imgs: [["box", "F7E1E1", "B23A4C"]], description: "Thirty red roses in a heart-shaped box for anniversaries and big apologies.", details: ["30 premium roses", "Heart-shaped box"] },

  { name: "Peace Lily", cat: "plants", price: 2490, sizes: "Small,Medium", colors: [C.white], imgs: [["plant", "EAF1E3", "F7F4EC"]], description: "A forgiving indoor plant with glossy leaves and white flowers.", details: ["Ceramic pot", "Water once a week", "Bright, indirect light"], featured: true },
  { name: "Money Plant in Pot", cat: "plants", price: 1490, sizes: "Small,Medium", colors: [C.mixed], imgs: [["plant", "EAF1E3", "8FB36D"]], description: "Trailing pothos in a simple pot. Thrives on a shelf or a desk.", details: ["Easy care", "Pot included"] },
  { name: "Mini Succulent Trio", cat: "plants", price: 1890, sizes: ONE, colors: [C.mixed], imgs: [["plant", "F6F2EA", "F4D35E"]], description: "Three little succulents in matching pots, almost impossible to over-care for.", details: ["Three pots", "Water every two weeks"], stock: 4 },

  { name: "Bridal Rose Bouquet", cat: "weddings", price: 9990, sizes: ONE, colors: [C.white, C.blush], imgs: [["bouquet", "F6F2EA", "EDE6D6"], ["bouquet", "FBE9E3", "F6CFC4"]], description: "A round bridal bouquet of garden roses and lisianthus, made the morning of your wedding.", details: ["Made to order: book 7 days ahead", "Matching buttonhole available"], featured: true },
  { name: "Floral Wreath Crown", cat: "weddings", price: 3490, sizes: ONE, colors: [C.blush, C.white], imgs: [["wreath", "F6F2EA", "F2C4B5"], ["wreath", "F6F2EA", "EDE6D6"]], description: "A delicate flower crown of spray roses and baby's breath for brides and bridesmaids.", details: ["Made to order", "Adjustable ribbon tie"] },
  { name: "Mehndi Flower Set", cat: "weddings", price: 4990, sizes: ONE, colors: [C.yellow, C.peach], imgs: [["wreath", "FBF4DC", "F4D35E"], ["wreath", "FBE9E3", "F2A88F"]], description: "Fresh flower jewellery (bracelets, earrings and a tikka) in marigold and roses.", details: ["Made fresh on the day", "Set of five pieces"] },
  { name: "Table Centrepiece", cat: "weddings", price: 3990, compareAt: 4490, sizes: "Small,Medium,Large", colors: [C.white, C.blush], imgs: [["vase", "F6F2EA", "EDE6D6"], ["vase", "FBE9E3", "F6CFC4"]], description: "A low, lush centrepiece for event tables. Order in any quantity.", details: ["Priced per piece", "Book 5 days ahead"] },
];

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

async function main() {
  // .env may point at the live store, so this only ever fills an empty database and never deletes anything
  const [users, products_, orders] = await Promise.all([db.user.count(), db.product.count(), db.order.count()]);
  if (users || products_ || orders) throw new Error("This database already has data, so nothing was changed. Sample data only goes into an empty database.");

  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  // A local SQLite test copy may use a simple temporary password; a real (Postgres) database always needs a strong one
  const localTest = /^file:/.test(process.env.DATABASE_URL ?? "");
  const problem = localTest && password.length >= 6 ? null : staffPasswordError(password);
  if (!email.includes("@") || problem) throw new Error(`Set ADMIN_EMAIL and ADMIN_PASSWORD first. ${problem ?? ""}`);

  console.log("Seeding Rosévia…");
  await db.user.create({ data: { email, name: "Store Owner", role: "SUPERADMIN", isVerified: true, password: await bcrypt.hash(password, 12) } });

  const catIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await db.category.create({
      data: { name: c.name, slug: c.slug, description: c.description, image: ph(c.kind, c.bg, c.fg), sortOrder: i },
    });
    catIds[c.slug] = row.id;
  }

  const created = [];
  for (const [i, p] of products.entries()) {
    const row = await db.product.create({
      data: {
        name: p.name,
        slug: slug(p.name),
        description: p.description,
        details: p.details.join("\n"),
        price: p.price,
        compareAt: p.compareAt ?? null,
        costPrice: Math.round((p.price * 0.42) / 10) * 10,
        sku: `RV-${String(1001 + i)}`,
        stock: p.stock ?? 12 + ((i * 7) % 40),
        sizes: p.sizes,
        colors: JSON.stringify(p.colors),
        images: JSON.stringify(p.imgs.map(([k, bg, fg]) => ph(k, bg, fg))),
        featured: !!p.featured,
        categoryId: catIds[p.cat],
        createdAt: new Date(Date.now() - (products.length - i) * 86400000),
      },
    });
    created.push(row);
  }

  // Sample orders so the dashboard has something to show
  const people = [
    ["Ayesha Khan", "Lahore"], ["Sara Ahmed", "Karachi"], ["Hira Malik", "Islamabad"], ["Bilal Raza", "Lahore"],
    ["Mahnoor Ali", "Faisalabad"], ["Usman Tariq", "Rawalpindi"], ["Zainab Hussain", "Karachi"], ["Fatima Noor", "Multan"],
  ];
  const statuses = ["DELIVERED", "DELIVERED", "SHIPPED", "CONFIRMED", "PENDING", "PENDING", "CANCELLED", "DELIVERED"];
  let number = 1001;
  for (let d = 0; d < 22; d++) {
    const [name, city] = people[d % people.length];
    const email = `${name.split(" ")[0].toLowerCase()}@example.com`;
    const customer = await db.customer.upsert({
      where: { email },
      update: {},
      create: { name, email, phone: "+92 300 1234567", city },
    });
    const picks = [created[(d * 5) % created.length], created[(d * 3 + 2) % created.length]].slice(0, 1 + (d % 2));
    const items = picks.map((p) => ({
      productId: p.id,
      name: p.name,
      image: JSON.parse(p.images)[0] ?? "",
      size: p.sizes.split(",")[0],
      color: JSON.parse(p.colors)[0]?.name ?? "",
      price: p.price,
      costPrice: p.costPrice,
      quantity: 1 + (d % 3 === 0 ? 1 : 0),
    }));
    const costTotal = items.reduce((s, it) => s + it.costPrice * it.quantity, 0);
    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const shipping = subtotal >= 5000 ? 0 : 250;
    await db.order.create({
      data: {
        number: number++,
        customerId: customer.id,
        name,
        email,
        phone: customer.phone,
        address: `House ${10 + d}, Street ${d + 2}`,
        city,
        subtotal,
        shipping,
        total: subtotal + shipping,
        costTotal,
        status: statuses[d % statuses.length],
        isPaid: statuses[d % statuses.length] === "DELIVERED",
        courierName: ["SHIPPED", "DELIVERED"].includes(statuses[d % statuses.length]) ? "TCS" : "",
        trackingNumber: ["SHIPPED", "DELIVERED"].includes(statuses[d % statuses.length]) ? `TCS${77310000 + d}` : "",
        createdAt: new Date(Date.now() - Math.floor(d * 0.65) * 86400000 - d * 3600000),
        items: { create: items },
      },
    });
  }

  // Coupons
  await db.coupon.createMany({
    data: [
      { code: "WELCOME10", description: "10% off first order", type: "PERCENTAGE", value: 10, maxDiscount: 1000, isPublic: true, perCustomerLimit: 1 },
      { code: "FREESHIP", description: "Free delivery, no minimum", type: "FREE_SHIPPING", value: 0, perCustomerLimit: 1 },
      { code: "BRIDAL500", description: "Rs. 500 off wedding orders over 5,000", type: "FIXED", value: 500, minOrder: 5000, usageLimit: 50, perCustomerLimit: 1 },
    ],
  });

  // Reviews
  const reviewers = ["Ayesha K.", "Sara A.", "Hira M.", "Mahnoor A.", "Zainab H."];
  const comments = [
    ["Absolutely beautiful", "Even prettier than the picture, and still fresh a week later. My mother loved them."],
    ["Right on time", "Ordered at noon and they arrived the same evening, with my message written on the card."],
    ["So fresh", "You can tell the flowers were bought that morning. Lovely wrapping too."],
    ["Will order again", "They called to confirm the time and the rider was very polite. Great service."],
  ];
  for (const [i, p] of created.entries()) {
    if (i % 3 === 2) continue;
    const n = 1 + (i % 3);
    let sum = 0;
    for (let r = 0; r < n; r++) {
      const rating = r === 2 ? 4 : 5;
      sum += rating;
      const [title, comment] = comments[(i + r) % comments.length];
      await db.review.create({ data: { productId: p.id, name: reviewers[(i + r) % reviewers.length], rating, title, comment, verified: r === 0, createdAt: new Date(Date.now() - (i + r) * 86400000) } });
    }
    await db.product.update({ where: { id: p.id }, data: { numReviews: n, rating: Math.round((sum / n) * 10) / 10 } });
  }

  // Ledger: accounts + expenses
  const bank = await db.account.create({ data: { name: "Meezan Business", type: "BANK", bankName: "Meezan Bank", accountNumber: "****4821", balance: 185000, isDefault: true } });
  const cash = await db.account.create({ data: { name: "Cash drawer", type: "CASH", balance: 22000 } });
  const wallet = await db.account.create({ data: { name: "JazzCash", type: "WALLET", accountNumber: "0300****567", balance: 9500 } });
  await db.expense.createMany({
    data: [
      { title: "Fresh flowers from the morning market", amount: 42000, category: "Inventory", recipient: "Lahore Flower Market", accountId: bank.id, loggedBy: "Store Owner", date: new Date(Date.now() - 9 * 86400000) },
      { title: "Instagram ads", amount: 12000, category: "Marketing", recipient: "Meta", accountId: bank.id, loggedBy: "Store Owner", date: new Date(Date.now() - 6 * 86400000) },
      { title: "Delivery riders", amount: 6800, category: "Shipping", recipient: "Riders", accountId: wallet.id, loggedBy: "Store Owner", date: new Date(Date.now() - 4 * 86400000) },
      { title: "Wrapping paper, ribbon and hat boxes", amount: 3500, category: "Inventory", recipient: "Pack Co.", accountId: cash.id, loggedBy: "Store Owner", date: new Date(Date.now() - 2 * 86400000) },
    ],
  });

  // Partners
  const a = await db.partner.create({ data: { name: "Partner A", splitPct: 60 } });
  const b = await db.partner.create({ data: { name: "Partner B", splitPct: 40 } });
  await db.investment.createMany({
    data: [
      { partnerId: a.id, amount: 300000, source: "Bank Transfer", notes: "Initial capital" },
      { partnerId: b.id, amount: 200000, source: "Bank Transfer", notes: "Initial capital" },
    ],
  });

  // Support inbox
  await db.supportMessage.create({ data: { name: "Hira Malik", email: "hira@example.com", subject: "Delivery time", orderRef: "RV-1003", message: "Hi, could the bouquet arrive before 6pm? It is a surprise for my sister's birthday." } });
  await db.supportMessage.create({ data: { name: "Bilal Raza", email: "bilal@example.com", subject: "Wedding flowers", message: "Do you do stage décor for a mehndi in March? About 200 guests.", status: "RESOLVED" } });

  // Storefront: a live deal of the day
  const dealProduct = created.find((p) => p.slug === "rose-hat-box");
  if (dealProduct) {
    await db.setting.upsert({
      where: { key: "storefront" },
      update: {},
      create: { key: "storefront", value: JSON.stringify({ deal: { active: true, productId: dealProduct.id, price: 5490, endsAt: new Date(Date.now() + 2 * 86400000).toISOString(), title: "Deal of the day" } }) },
    });
  }

  console.log(`Done: ${categories.length} categories, ${products.length} products, 22 orders, coupons, reviews, ledger.`);
  console.log(`Admin login → ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
