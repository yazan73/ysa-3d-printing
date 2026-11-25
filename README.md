# YSA 3D Printing website

A fast, mobile-first, bilingual (Arabic / English) website for YSA 3D Printing in Damascus. No backend: everything is static files, and every button leads to WhatsApp.

## ملخص بالعربي

- **التشغيل:** `npm install` ثم `npm run dev`.
- **النشر:** `npm run build` ثم اسحب مجلد `dist` إلى Netlify، أو اربط المستودع من GitHub.
- **تعديل المنتجات:** الملف `src/data/products.ts` (الطابعات والفيلامنت) و `src/data/customPrints.ts` (أفكار الطباعة المخصصة). كل ملف فيه شرح بأوله.
- **رقم الواتساب:** بالملف `src/data/site.ts` فقط. نصوص الرسائل بالملف `src/lib/whatsapp.ts`.
- **الصور:** حط الصورة بمجلد `assets-src` ثم شغّل `npm run images`.
- **المعلومات الناقصة:** أي شي مكتوب عليه `TODO_CONFIRM` بالملف `src/data/site.ts` مخفي من الموقع لحد ما تعبّيه.

## Run it

```bash
npm install
npm run dev        # development, http://localhost:5173
npm run build      # type-check, lint, pre-render every page into dist/
npm run preview    # serve dist/ at http://localhost:4173
npm test           # Playwright tests (run npm run build first)
```

Node 20 or newer.

## Deploy to Netlify

**Option A, drag and drop:** run `npm run build`, then drag the `dist` folder onto https://app.netlify.com/drop.

**Option B, connect GitHub:** push this folder to a GitHub repository, then in Netlify choose "Add new site" → "Import an existing project". The settings are read from `netlify.toml` (build command `npm run build`, publish folder `dist`).

**Site address:** link previews (WhatsApp, Instagram) need the full address of the site. On Netlify with Option B this is automatic. If you use a custom domain or Option A, build with the address set:

```bash
VITE_SITE_URL=https://your-domain.com npm run build
```

(On Windows PowerShell: `$env:VITE_SITE_URL="https://your-domain.com"; npm run build`.)

## Change the content

Everything lives in `src/data/`. Each file starts with step-by-step comments.

| What | File |
|---|---|
| WhatsApp number, Instagram, city, facts to confirm | `src/data/site.ts` |
| Printers and filaments | `src/data/products.ts` |
| Custom print examples | `src/data/customPrints.ts` |
| Gallery "Our work" | `src/data/gallery.ts` |
| FAQ | `src/data/faq.ts` |
| Category and material names | `src/data/labels.ts` |
| Interface texts (Arabic / English) | `src/i18n/ar.json`, `src/i18n/en.json` |
| WhatsApp message wording | `src/lib/whatsapp.ts` |

### Add or edit a product

Open `src/data/products.ts`, copy a `printer({...})` or `filament({...})` block to the **end** of its list and edit it. Codes (`YSA-PR-001`, `YSA-FL-001`...) are numbered by position, so adding at the end keeps existing codes stable. To hide a product without shifting codes, add `hidden: true`.

Only use specs from the manufacturer's official page, and put that page in `source`.

### Add or edit a custom print example

Open `src/data/customPrints.ts`, copy an `item("category", {...})` block to the end of its category and edit it.

### Change the WhatsApp number or texts

- Number: `whatsapp.number` in `src/data/site.ts` (digits only, with country code).
- Message wording: the templates in `src/lib/whatsapp.ts` (Arabic and English side by side). Run `npm test` afterwards: the tests check every kind of message.

### Replace images

1. Put the picture in `assets-src/` (for example `assets-src/custom/car/car-01.jpg`, or your own photos in `assets-src/ysa/`).
2. Run `npm run images`. It writes AVIF + WebP in three sizes to `public/images/` and updates the blurred placeholders.
3. If it is a new file name, point the data file at it (the key is the path inside `assets-src` without the extension).

**Logo:** replace `public/brand/ysa-logo.png` with the real logo (square PNG, transparent background, 1024px or larger), then run `npm run images` to rebuild the favicons, app icons and share images.

**Hero vase poster:** `npm run build && npm run preview`, then `node scripts/poster.mjs` and `npm run images`.

## Facts still to confirm

Open `src/data/site.ts`. Everything marked `TODO_CONFIRM` is `null` and hidden from the site until you fill it in: address, opening hours, delivery area, turnaround, founding year, order and customer counts, maximum print size, email.

## How it is built

- Vite + React 18 + TypeScript (strict), Tailwind CSS with design tokens as CSS variables
- Pre-rendered at build time with vite-react-ssg: every page, in both languages, is real HTML with its own title, description and share image
- Motion for interface animation, GSAP + ScrollTrigger + Lenis for scroll storytelling (loaded after first paint), React Three Fiber for the hero object only (capable devices only)
- `/design-system` shows every token, component and motion preset
- Project standards for future work are in `CLAUDE.md`. Image sources are in `CREDITS.md`.
