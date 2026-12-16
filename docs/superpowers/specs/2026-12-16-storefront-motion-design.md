# Storefront motion and polish — short design

**Intent.** Make the Rosévia storefront feel crafted and premium rather than templated, mainly through richer, varied motion. Approved in chat on 2026-12-16.

**Goals**
- Hero: headline reveals word by word; petals get depth (near = bigger/blurred/faster, far = smaller/slower); photo drifts slightly with the pointer.
- Scroll: varied entrances instead of one "rise-in" everywhere. Section ornaments draw in; product grids stagger card by card.
- Product cards: subtle tilt and soft light under the pointer; wishlist heart pops; add-to-cart flies a thumbnail to the bag and the count bumps.
- Soft cross-fade between pages (View Transitions, where the browser supports it).
- One Hairline line-drawn bouquet that follows the pointer, on the 404 page and the empty cart.

**Non-goals.** Admin panel stays as is. No redesign of layout, palette or type. No new animation library.

**Anti-goals.** Anything that slows the page, shifts layout, or ignores "reduce motion". Motion that hides content when JS or scroll timelines are missing.

**Constraints.** Next 15 + Tailwind 4, CSS-first. Only `transform`/`opacity`/`filter` animated. Every effect off under `prefers-reduced-motion`; pointer effects only on fine pointers.

**Approaches considered**
1. *Astryx design system* — rejected: StyleX build change, full component rewrite, replaces the brand look.
2. *Add an animation library (Framer Motion / GSAP)* — rejected: extra weight for effects CSS + small hooks can do.
3. *CSS-first with a few tiny client hooks (chosen)* — builds on the existing keyframes and `.reveal` scroll timelines; smallest, fastest, fits the codebase.

**Left to the builder.** Exact timings/easings, the Hairline concept details, how the figure is embedded (iframe of a static HTML file in `public/` is fine).
