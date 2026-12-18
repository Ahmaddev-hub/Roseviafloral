import Link from "next/link";
import { cachedCard, cachedCategories, cachedHome, cachedSettings, cachedStorefront } from "@/lib/store-data";
import { toCard } from "@/lib/catalog";
import { isDealLive } from "@/lib/pricing";
import { ProductCard } from "@/components/store/product-card";
import { Satin } from "@/components/store/satin";
import { Countdown } from "@/components/store/deal-countdown";
import { Stars } from "@/components/store/stars";
import { Ornament, SectionTitle } from "@/components/store/ornament";
import { HeroParallax } from "@/components/store/hero-parallax";
import { HairlineFigure } from "@/components/hairline-figure";
import { formatPrice, productImages } from "@/lib/utils";

/** Fixed so the server and browser draw the same petals */
const PETALS = [
  { left: 6, dur: 13, delay: 0, size: 0.9, drift: 80 },
  { left: 18, dur: 16, delay: 4, size: 0.7, drift: -40 },
  { left: 31, dur: 12, delay: 8, size: 1.1, drift: 60 },
  { left: 44, dur: 18, delay: 2, size: 0.8, drift: 100 },
  { left: 57, dur: 14, delay: 10, size: 1, drift: -70 },
  { left: 69, dur: 17, delay: 6, size: 0.75, drift: 50 },
  { left: 81, dur: 13, delay: 1, size: 1.05, drift: -50 },
  { left: 92, dur: 15, delay: 7, size: 0.85, drift: 30 },
  { left: 12, dur: 20, delay: 3, size: 0.5, drift: 40 },
  { left: 38, dur: 9, delay: 5, size: 1.5, drift: -90 },
  { left: 63, dur: 21, delay: 9, size: 0.45, drift: -30 },
  { left: 86, dur: 10, delay: 11, size: 1.4, drift: 70 },
];
/** Size sets depth: big petals are near (soft focus), small ones far (faint) */
const depth = (size: number) => (size >= 1.05 ? "near" : size <= 0.75 ? "far" : "");

const LETTER_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

/** Every size currently on sale, bra sizes first (band, then cup), then letter sizes. */
function sizeRun(rows: { sizes: string }[]) {
  const all = new Set(rows.flatMap((r) => r.sizes.split(",").map((s) => s.trim()).filter(Boolean)));
  const bra = [...all].filter((s) => /^\d{2}[A-H]{1,2}$/.test(s)).sort((a, b) => a.slice(0, 2).localeCompare(b.slice(0, 2)) || a.slice(2).localeCompare(b.slice(2)));
  const letter = LETTER_ORDER.filter((s) => all.has(s));
  return { bra, letter };
}

export default async function HomePage() {
  const [settings, sf, categories, { featured, latest, reviews, sizeRows }] = await Promise.all([
    cachedSettings(),
    cachedStorefront(),
    cachedCategories(),
    cachedHome(),
  ]);

  const heroProduct = featured.find((p) => p.category.slug === "bouquets") ?? featured[0];
  const second = featured.find((p) => p.category.slug === "arrangements" && p.id !== heroProduct?.id) ?? featured.find((p) => p.id !== heroProduct?.id);
  const heroA = productImages(heroProduct?.images ?? "[]")[0];
  // Until a real hero photo is uploaded, a flat-lay illustration sits behind the headline
  const heroBg = sf.hero.image || "/ph/hero";
  const heroB = productImages(second?.images ?? "[]")[0];
  const auto = sizeRun(sizeRows);
  const picked = (list: string) => list.split(",").filter(Boolean);
  const sizes = { bra: sf.sizeRun.bras ? picked(sf.sizeRun.bras) : auto.bra, letter: sf.sizeRun.letters ? picked(sf.sizeRun.letters) : auto.letter };

  const dealLive = isDealLive(sf.deal);
  const dealProduct = dealLive ? await cachedCard(sf.deal.productId) : null;
  const c = settings.currency;
  const t = sf.text;
  const story = ([[t.story1Title, t.story1Text], [t.story2Title, t.story2Text], [t.story3Title, t.story3Text]]).filter(([title, text]) => title || text);

  return (
    <>
      {/* Hero: a full-width photograph that slowly settles, petals drifting down, the words rising in one by one */}
      <section className="relative isolate flex min-h-[560px] items-center justify-center overflow-hidden bg-ink text-paper md:min-h-[78vh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <HeroParallax>
          <img src={heroBg} alt={sf.hero.image ? sf.hero.imageAlt : ""} className="hero-zoom h-full w-full object-cover" />
        </HeroParallax>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(52_57_47/0.5),rgb(52_57_47/0.75))]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {PETALS.map((p, i) => (
            <span key={i} className={`petal ${depth(p.size)}`} style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, width: 14 * p.size, height: 18 * p.size, ["--drift" as string]: `${p.drift}px` }} />
          ))}
        </div>
        <div className="hero-in mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
          <p className="caps text-paper/85">{t.siteTagline}</p>
          <h1 aria-label={sf.hero.headline} className="words mt-5 font-serif text-[46px] font-normal leading-[1.05] sm:text-[64px] md:text-[84px]">
            {sf.hero.headline.split(/\s+/).filter(Boolean).map((word, i, all) => (
              <span key={i} aria-hidden style={{ ["--w" as string]: i }}>{word}{i < all.length - 1 ? "\u00a0" : ""}</span>
            ))}
          </h1>
          <div className="mt-6 flex flex-col items-center">
            <Ornament light />
            <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-paper/85 md:text-[17px]">{sf.hero.desc}</p>
          </div>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {sf.hero.ctaText && <Link href={sf.hero.ctaHref || "/shop"} className="btn-rose">{sf.hero.ctaText}</Link>}
            {sf.hero.secondaryText && <Link href={sf.hero.secondaryHref || "/shop"} className="btn-outline-light">{sf.hero.secondaryText}</Link>}
          </div>
        </div>
      </section>

      {/* Green band with the promises, like a ribbon under the hero */}
      {sf.trust.length > 0 && (
        <section className="bg-sage text-ink">
          <ul className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-5 text-center font-serif text-[15px] md:text-[16px]">
            {sf.trust.slice(0, 4).map((point) => (
              <li key={point} className="flex items-center gap-3"><span className="sway inline-block text-wine-dark" aria-hidden>❀</span>{point}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Two featured pieces, framed like the shop window */}
      {(heroProduct || second) && (
        <section className="mx-auto max-w-[1200px] px-4 pt-16 md:px-8 md:pt-24">
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            {[[heroProduct, heroA, "aspect-[4/3]"], [second, heroB, "aspect-[4/3]"]].map(([p, img, ratio], i) =>
              p && typeof p === "object" ? (
                <Link key={i} href={`/product/${p.slug}`} className={`${i === 0 ? "reveal-left" : "reveal-right"} group block`}>
                  <div className="framed bg-sand">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img as string} alt={p.name} className={`${ratio} w-full object-cover`} />}
                  </div>
                  <div className="mt-5 text-center">
                    <p className="font-serif text-xl uppercase tracking-[0.06em] transition-colors group-hover:text-wine md:text-2xl">{p.name}</p>
                    <p className="caps mt-2 !text-[13px] text-wine">{formatPrice(p.price, c)}</p>
                  </div>
                </Link>
              ) : null,
            )}
          </div>
        </section>
      )}

      {/* Size run: every size in stock, set like the printed size scale on a care label */}
      {sf.sizeRun.show && (sizes.bra.length > 0 || sizes.letter.length > 0) && (
        <section className="relative mt-20 overflow-hidden bg-ink text-paper md:mt-28" aria-labelledby="size-run">
          {sf.sizeRun.satin && <Satin />}
          <div className="relative mx-auto max-w-[1400px] px-4 py-14 md:px-8 md:py-20">
            <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:justify-between">
              <h2 id="size-run" className="reveal font-serif text-[34px] leading-tight md:text-5xl">{t.sizeTitle}</h2>
              <p className="max-w-md text-[15px] leading-relaxed text-paper/70">
                {t.sizeText}{" "}
                {t.sizeLink && <Link href={t.sizeLinkHref} className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-paper">{t.sizeLink}</Link>}
              </p>
            </div>
            {sizes.bra.length > 0 && (
              <div className="mt-10">
                <p className="text-sm text-paper/60">{t.sizeBras}</p>
                <ul className="no-scrollbar mt-3 flex overflow-x-auto border-l border-t border-paper/20">
                  {sizes.bra.map((s) => (
                    <li key={s} className="min-w-[5.5rem] flex-1 border-b border-r border-paper/20 md:min-w-0">
                      <Link href={`/shop?size=${encodeURIComponent(s)}`} className="block px-4 py-4 font-serif text-3xl tabular-nums transition-colors hover:bg-paper hover:text-ink md:px-5 md:py-6 md:text-[44px]">{s}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {sizes.letter.length > 0 && (
              <div className="mt-8">
                <p className="text-sm text-paper/60">{t.sizeLetters}</p>
                <ul className="no-scrollbar mt-3 flex overflow-x-auto border-l border-t border-paper/20">
                  {sizes.letter.map((s) => (
                    <li key={s} className="min-w-[5.5rem] flex-1 border-b border-r border-paper/20 md:min-w-0">
                      <Link href={`/shop?size=${encodeURIComponent(s)}`} className="block px-4 py-4 font-serif text-3xl transition-colors hover:bg-paper hover:text-ink md:px-5 md:py-6 md:text-[44px]">{s}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {sf.trust.length > 0 && (
              <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-2 text-sm text-paper/70">
                {sf.trust.slice(0, 4).map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24">
        <SectionTitle eyebrow={t.catEyebrow} title={t.catTitle} />
        <div className="no-scrollbar -mx-4 mt-10 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:mt-12 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:px-0">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/shop?category=${cat.slug}`} style={{ ["--i" as string]: categories.indexOf(cat) }} className="reveal-zoom group w-[62%] shrink-0 snap-start text-center md:w-auto">
              <div className="framed bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image || "/ph/bouquet"} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </div>
              <p className="mt-4 font-serif text-lg uppercase tracking-[0.1em] md:text-xl">{cat.name}</p>
              <span className="caps mt-3 inline-block bg-wine px-5 py-2 text-paper transition-colors group-hover:bg-wine-dark">{t.catButton}</span>
            </Link>
          ))}
        </div>
        {t.catLink && <p className="mt-10 text-center"><Link href={t.catLinkHref} className="caps link-underline">{t.catLink}</Link></p>}
      </section>

      {/* Deal of the day */}
      {dealProduct && (
        <section className="mx-auto max-w-[1200px] px-4 md:px-8">
          <div className="reveal-zoom grid bg-sage-soft md:grid-cols-2">
            <Link href={`/product/${dealProduct.slug}`} className="framed bg-sand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={productImages(dealProduct.images)[0]} alt={dealProduct.name} className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
            </Link>
            <div className="flex flex-col justify-center gap-6 p-8 md:p-14">
              <p className="caps text-wine">{sf.deal.title || "Deal of the day"}</p>
              <h2 className="font-serif text-4xl leading-tight md:text-5xl">{dealProduct.name}</h2>
              <p className="flex items-baseline gap-3">
                <span className="font-serif text-4xl">{formatPrice(sf.deal.price, c)}</span>
                <span className="text-muted line-through">{formatPrice(dealProduct.price, c)}</span>
                <span className="text-sm text-wine">{Math.round((1 - sf.deal.price / dealProduct.price) * 100)}% off</span>
              </p>
              {sf.deal.endsAt && <Countdown endsAt={sf.deal.endsAt} />}
              <div className="flex flex-wrap items-center gap-4">
                <Link href={`/product/${dealProduct.slug}`} className="btn-rose">{sf.dealButton || "Shop the deal"}</Link>
                <span className="text-sm text-muted">{dealProduct.stock} left</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bestsellers */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24">
        <SectionTitle eyebrow={t.bestEyebrow} title={t.bestTitle} />
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-12 md:grid-cols-4 md:gap-x-7 md:gap-y-14">
          {featured.slice(0, 8).map((p, i) => (
            <ProductCard key={p.id} product={toCard(p, sf.deal)} currency={c} priority={i < 4} index={i % 4} />
          ))}
        </div>
        {t.bestLink && <p className="mt-12 text-center"><Link href={t.bestLinkHref} className="btn-rose">{t.bestLink}</Link></p>}
      </section>

      {/* Promo banners */}
      {sf.showBanners && sf.banners.length > 0 && (
        <section className="mx-auto grid max-w-[1200px] gap-6 px-4 md:grid-cols-2 md:px-8">
          {sf.banners.slice(0, 2).map((b, i) => (
            <Link key={i} href={b.href || "/shop"} className={`${i === 0 ? "reveal-left" : "reveal-right"} group grid min-h-[300px] grid-cols-5 bg-peach-soft`}>
              <div className="col-span-3 flex flex-col justify-end p-8">
                {b.eyebrow && <p className="caps text-wine">{b.eyebrow}</p>}
                <p className="mt-2 font-serif text-3xl leading-tight md:text-[40px]">{b.title}</p>
                {b.desc && <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">{b.desc}</p>}
                <span className="caps mt-6 self-start bg-wine px-6 py-3 text-paper transition-colors group-hover:bg-wine-dark">{b.button || t.catButton}</span>
              </div>
              <div className="framed col-span-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.image && <img src={b.image} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Story: why us, on a soft green ground */}
      <section className="mt-20 bg-sage-soft md:mt-28">
        <div className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24">
          <SectionTitle eyebrow={t.storyEyebrow} title={t.storyTitle} />
          {/* The stand waiting for the morning's flowers; plates take the band's green so they sit on it */}
          <HairlineFigure className="reveal-zoom mx-auto -mb-6 -mt-2 w-full max-w-[360px]" style={{ ["--hairline-plate" as string]: "var(--color-sage-soft)" }} />
          <div className="grid gap-10 text-center sm:grid-cols-3">
            {story.map(([title, text], i) => (
              <div key={i} className="reveal flex flex-col items-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper font-serif text-2xl italic text-wine shadow-[0_8px_24px_-14px_rgb(52_57_47/0.5)]">{i + 1}</span>
                <p className="mt-5 font-serif text-xl">{title}</p>
                <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="bg-sand">
          <div className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24">
            <SectionTitle eyebrow={t.reviewEyebrow} title={t.reviewTitle} />
            <div className="mt-14 grid gap-12 text-center md:grid-cols-3 md:gap-10">
              {reviews.map((r) => (
                <figure key={r.id} className="reveal flex flex-col items-center">
                  <Stars value={r.rating} />
                  <blockquote className="mt-4 flex-1 font-serif text-[21px] italic leading-snug">“{r.comment}”</blockquote>
                  <figcaption className="mt-6 text-sm text-muted">
                    {r.name}{r.verified && ", verified buyer"}, on the{" "}
                    <Link href={`/product/${r.product.slug}`} className="link-underline text-ink">{r.product.name}</Link>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New in */}
      <section className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24">
        <SectionTitle eyebrow={t.newEyebrow} title={t.newTitle} />
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-12 md:grid-cols-4 md:gap-x-7 md:gap-y-14">
          {latest.map((p, i) => <ProductCard key={p.id} product={toCard(p, sf.deal)} currency={c} index={i % 4} />)}
        </div>
        {t.newLink && <p className="mt-12 text-center"><Link href={t.newLinkHref} className="btn-sage">{t.newLink}</Link></p>}
      </section>
    </>
  );
}
