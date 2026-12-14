"use server";

import { db, textMatch } from "@/lib/db";
import { forSale } from "@/lib/catalog";
import { getStorefront } from "@/lib/settings";
import { unitPrice } from "@/lib/pricing";
import { productImages } from "@/lib/utils";
import { param } from "@/lib/input";
import { limitSoft } from "@/lib/rate-limit";

export type SearchHit = { id: string; slug: string; name: string; category: string; price: number; image: string };

export async function searchProducts(q: string): Promise<SearchHit[]> {
  const term = param(q, 60);
  if (term.length < 2 || (await limitSoft("search"))) return [];
  const [rows, sf] = await Promise.all([
    db.product.findMany({
      where: { ...forSale, OR: [{ name: textMatch(term) }, { description: textMatch(term) }, { category: { name: textMatch(term) } }] },
      include: { category: { select: { name: true } } },
      take: 6,
      orderBy: [{ featured: "desc" }, { numReviews: "desc" }],
    }),
    getStorefront(),
  ]);
  return rows.map((p) => ({ id: p.id, slug: p.slug, name: p.name, category: p.category.name, price: unitPrice(p, sf.deal), image: productImages(p.images)[0] ?? "" }));
}
