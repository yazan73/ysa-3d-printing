# YSA 3D Printing: project standards

Frontend-only, mobile-first, bilingual (Arabic RTL default, English) site for a real 3D-printing shop in Damascus. Business goal: every visitor ends up in a WhatsApp chat with a product code or a filled-in order.

Priorities when things conflict: (1) works on a mid-range Android phone inside Instagram's browser, (2) fast and smooth, (3) beautiful, (4) extras.

## Commands

- `npm run dev` / `npm run build` (type-check + lint + pre-render + sitemap) / `npm run preview`
- `npm run images`: optimise `assets-src/**` to `public/images/**`, rebuild brand files and share images
- `npm test`: Playwright (unit + phone e2e). Build first.
- `node scripts/tour.mjs home 375 ar` then `node scripts/sheet.mjs home-375-ar`: review screenshots

## Honesty rules (never break)

- No invented testimonials, customer counts, awards, prices, stock levels, delivery promises or "authorized dealer" claims.
- Unknown business facts live in `src/data/site.ts` as `TODO_CONFIRM` (`null`), are hidden from the UI while unset, and are listed for the owner.
- Product specs come only from the manufacturer's official page (`sourceUrl`). If it is not stated there, leave it out.
- Brand names are plain text. No brand logos.
- Stats in "Why YSA" are counted from the catalogue, never typed in.
- Characters: only original or generic figurines. Never copyrighted or trademarked characters.
- Every image is local, with `sourceUrl` and `license` recorded. No hotlinking.

## Folders

```
src/app/            router, Root layout, ScrollEngine (Lenis + GSAP, lazy chunk)
src/components/ui/  Button, Chip, Badge, Cards, Sheet, Accordion, Tabs, Stepper, Picture, WhatsAppLink...
src/components/motion/  Reveal, SplitHeading, Magnetic, TiltCard, Marquee, CountUp, ParallaxImage, PrintProgress, NetworkCanvas, Chrome, Fx
src/components/three/   HeroScene (the only React Three Fiber code)
src/sections/       home sections; sections/fx = GSAP scroll choreography (lazy)
src/pages/          one file per route, exports `Component`
src/data/           all content: site.ts, products.ts, customPrints.ts, gallery.ts, faq.ts, labels.ts
src/lib/            whatsapp.ts, motion.ts, device.ts, seo.ts, storage.ts, stores.ts, reveal.ts
src/i18n/           ar.json, en.json (no hard-coded UI strings in components)
src/styles/         tokens.css, globals.css
scripts/            images, og, art, poster, fonts, postbuild, screenshots
```

## Design tokens (src/styles/tokens.css)

- Identity source: the shop's Instagram (logo + posts). Real logo in `brand-src/` (mark + lockup), built to `public/brand/` by `npm run images`.
- Surfaces `--bg-950 #121418`, `--bg-900 #171A20`, `--bg-800 #1D2027` (the Instagram post background), `--bg-700 #272B34`, hairline `--line rgba(93,175,160,.10)`
- Brand `--teal-400 #48C2B4`, `--cyan-500 #3A9FAF`, `--blue-600 #3F7AAE`; button gradient `--grad-brand` (light teal to steel blue, dark text); headings `.metal` use `--grad-logo` (teal into orange, like the logo letters)
- Accent `--orange-500 #F2783A` is the hot nozzle (logo orange): keep it for single words and small marks. `--orange-300 #F6AE7E` glow.
- Text `--text-100 #F2F6FA`, `--text-300 #A9B6C8`, `--text-500 #8190A6` (lifted from #6B7A90 for WCAG AA)
- `--wa #25D366` for WhatsApp only
- Type: Cairo (self-hosted variable, Arabic + Latin subsets) for all display and body text in both languages; codes JetBrains Mono; calligraphy Aref Ruqaa / Amiri (design-system page only). Fluid scale `.t-display` 44→96, `.t-h1` 34→64, `.t-h2` 26→44, `.t-h3` 20→28, body 16→18, caption 13.
- Radius 12 chips, 20 cards, 28 panels, pill buttons. 4px spacing base, 20px mobile gutter, sections 96px mobile / 160px desktop.
- Elevation: coloured glow + 1px gradient border (`.gborder`). No grey drop shadows.
- Motifs: layer lines (`.layers`, `.divider`), build-plate grid (`.plate`), nozzle dot (`.nozzle`), low-poly network (hero and final CTA only), metallic type (`.metal`).

## Motion rules (src/lib/motion.ts)

- Ease: luxe `(0.22,1,0.36,1)`, inOut `(0.65,0,0.35,1)`, snappy `(0.32,0.72,0,1)`. Duration xs .2, sm .35, md .6, lg .9, xl 1.4. Stagger chars .015 (Latin only), words .04, cards .07. Springs soft {120,20}, ui {400,30}.
- One hero motion per viewport. Vocabulary: masked text rise, layer-line clip reveals, image 1.08 → 1, slow parallax (max 8 to 12%), sheen sweeps. Nothing else.
- Animate only transform, opacity and clip-path (plus SVG attributes inside the pinned story).
- Three layers of animation, by cost:
  1. CSS reveals (`<Reveal>`, `<SplitHeading>`) driven by one IntersectionObserver. Enabled by `html.anim`, so content is visible without JS and in reduced motion.
  2. Motion (`motion/react-m` inside `<LazyMotion strict>`): UI state, layout, drag, sheets. Always use `m.*`, never `motion.*`.
  3. GSAP + ScrollTrigger + Lenis: only in `src/app/ScrollEngine.tsx` and `src/sections/fx`, loaded after first paint through `<Fx>`. Use `useGSAP` with a scope. Sections must be fully readable before the fx loads.
- Device tiers (`lib/device.ts`, classes on `<html>`): `full`, `lite` (no R3F, fewer nodes, no blur), `reduced` (no Lenis, no scrub or parallax, fades only).
- A layers reveal clips its CHILD, not itself (a fully clipped element never reports as visible).
- Pinned horizontal scroll flips its sign in RTL. Native scroll-snap rows get `data-lenis-prevent`.

## Arabic text rules

- Never split Arabic by character for animation. Words or lines only.
- No `letter-spacing` and no `text-transform` on Arabic (enforced in globals.css).
- Gradient (`background-clip: text`) headings need vertical padding (`.metal` has it). Check every new heading for clipped dots and descenders.
- Western digits (0-9) in codes and specs in both languages.
- Mixed Arabic/Latin strings (product names, codes, specs) go in `<bdi>` or `dir="ltr"`.
- Logical CSS only (`ms-`, `pe-`, `start-`, `end-`). Note: an element with its own `dir="ltr"` resolves `start/end` by its own direction, so position a wrapper, not the `<bdi>`.
- Copy: short, warm, Levantine-friendly Arabic. English is a real translation.

## WhatsApp rules

- The number lives only in `src/data/site.ts`. All messages are built in `src/lib/whatsapp.ts` and stay under 1,000 characters.
- Every WhatsApp button is `<WhatsAppLink>`: a real `<a href>` with `target="_blank" rel="noopener noreferrer"`.
- Product messages end with the page link.

## Routing and SEO

- Arabic at `/...`, English at `/en/...`. Every route (including each `/product/:code`) is pre-rendered by vite-react-ssg with its own title, description, canonical, hreflang and share image. Use `<TLink to="/path">` for internal links and `<Seo>` on every page.
- Do not add react-router `future` flags: `v7_partialHydration` breaks hydration here (the page renders twice).
- `localStorage` only through `lib/storage.ts` (never throws).

## Order tracker (/orders, private)

- `public/orders/` (plain JS page) + `netlify/functions/orders.mts` (API, Netlify Blobs). Not part of the React site, never linked from it, not in the sitemap.
- yazan and yousef each have a secret link (`/orders/#k=...`). The repo is public: only key hashes live here. Never commit a key, an order, a customer name or the print rates.
- Deploy previews use separate `-test` stores. Test: `npx playwright test orders`.

## Ask before adding any dependency outside the stack.
