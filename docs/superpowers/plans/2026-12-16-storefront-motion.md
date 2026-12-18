# Storefront Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Richer, varied, reduced-motion-safe animation across the Rosévia storefront, plus one Hairline figure for empty states.

**Architecture:** CSS-first. New keyframes and utilities in `globals.css`; a few tiny client components for pointer-driven effects (they write CSS custom properties, CSS does the drawing). The Hairline kernel and figure are served as static scripts from `public/hairline/` and mounted inline by a client component (iframes are blocked by the site's `X-Frame-Options: DENY`).

**Tech Stack:** Next 15 App Router, React 19, Tailwind 4, Hairline kernel (plain JS).

**Spec:** `docs/superpowers/specs/2026-12-16-storefront-motion-design.md`

## Global Constraints

- Animate only `transform`, `opacity`, `filter`, `clip-path`, `stroke-dashoffset`.
- Every effect off under `prefers-reduced-motion: reduce` (the existing global rule already shortens durations; pointer effects must also not attach).
- Pointer effects only under `(hover: hover) and (pointer: fine)`.
- No new npm dependencies. Admin panel untouched.
- Content must be visible without JS and without scroll-timeline support.

## Review Focus

1. Reduced motion on: no tilt, no parallax, no petal motion, headline fully visible at once.
2. Touch phones: no tilt/sheen stuck on after a tap; cards still tappable.
3. Browsers without `animation-timeline` (Firefox, Safari < 26): every `.reveal*` element visible.
4. Empty bag opened repeatedly: Hairline figure mounts once per open and tears down on close (no stacked loops or duplicate `<style>`).
5. Hero headline set in the admin with extra spaces or one word: word split still renders the exact text.

---

### Task 1: Motion foundation in CSS

**Files:** Modify `src/app/globals.css`

- [ ] Add `.reveal-left`, `.reveal-right`, `.reveal-zoom` (scroll-timeline variants of `.reveal`), and stagger via `animation-delay: calc(var(--i, 0) * 70ms)` for non-timeline entrance (`.stagger > *`).
- [ ] Add `.words > span` word-by-word rise (blur 6px → 0, 18px → 0, delay `calc(var(--w) * 60ms + .2s)`).
- [ ] Petal depth classes: `.petal.near` (bigger, `blur(1.5px)`, faster), `.petal.far` (smaller, `opacity .55`).
- [ ] `.draw-in path[data-line]` ornament line draw using `stroke-dasharray/offset`, triggered by `.reveal` timeline or on load.
- [ ] `.tilt` card: `transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry))`, and `.sheen` radial highlight at `var(--mx) var(--my)`.
- [ ] `heart-pop`, `bag-bump`, `line-glow`, `page-in` keyframes.
- [ ] Verify: `npm run build` compiles; page renders with JS disabled.

### Task 2: Hero

**Files:** Modify `src/app/(store)/(home)/page.tsx`; Create `src/components/store/hero-parallax.tsx`

**Interfaces:** `HeroParallax({ children }: { children: React.ReactNode })` — client; on fine pointers sets `--px`/`--py` (−1…1) on its root, rAF-throttled; renders `<div className="hero-parallax">`.

- [ ] Split `sf.hero.headline` on whitespace into `<span style={{"--w": i}}>` inside `h1.words`, with a visually hidden full string for screen readers (`aria-label` on h1).
- [ ] Petals: alternate `near`/`far` classes; add 4 more fixed petals.
- [ ] Wrap hero image in `HeroParallax`; image translates up to 14px opposite the pointer.
- [ ] Section titles use ornament draw-in; grids get `--i` per card.

### Task 3: Cards, wishlist, bag

**Files:** Modify `product-card.tsx`, `wishlist.tsx`, `cart.tsx`, `cart-drawer.tsx`, `header.tsx`, `ornament.tsx`

**Interfaces:** `CartCtx` gains `lastAdded: string | null` (key of the most recently added line; cleared after 1.6s).

- [ ] Card: pointer move on `.framed` sets `--rx/--ry/--mx/--my` (max 4°); reset on leave; fine pointers only.
- [ ] Heart: when toggled on, replay `heart-pop` (key the icon on state).
- [ ] Bag count badges replay `bag-bump` when count changes (key on count).
- [ ] Drawer slides in like the wishlist drawer; line with `key === lastAdded` gets `line-glow`.
- [ ] Bag progress bar eases (`transition-[width] duration-700`).

### Task 4: Page transitions

**Files:** Create `src/app/(store)/template.tsx`

- [ ] `template.tsx` wraps children in `<div className="page-in">` (opacity .0→1, 8px rise, 400ms). Template remounts per navigation so every page fades in.

### Task 5: Hairline empty-state figure

**Files:** Create `public/hairline/kernel.js` (verbatim copy), `public/hairline/buckets.js`, `src/components/hairline-figure.tsx`; Modify `src/app/not-found.tsx`, `cart-drawer.tsx`

**Interfaces:** `HairlineFigure({ className }: { className?: string })` — client; installs `window.hairline` host that mounts into its own stage, loads `/hairline/kernel.js` then `/hairline/buckets.js` once, destroys on unmount; colours via `--hairline-plate/hi/edge/mid/lo` from the Rosévia palette.

- [ ] Concept **Buckets**: a florist's stepped stand of five tin buckets, every one empty. The pointer picks a bucket; it lifts, neighbours part, staggered outwards. Read-out `bucket 3 · 0`; rest = stepped heights with the middle rim bright. Slider = stagger.
- [ ] Verify with the skill's `validate.mjs` / `look.mjs` until they exit 0.
- [ ] Mount on 404 (above "404") and in the empty bag.

### Task 6: Verify in the browser

- [ ] Home, shop, product, 404, bag: no console errors, reduced-motion emulation shows everything static, mobile viewport has no tilt.
