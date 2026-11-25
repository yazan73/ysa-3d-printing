import type { L } from "./types";

/* ==========================================================================
   SITE SETTINGS: the only place where business facts live.

   HOW TO EDIT (no coding needed):
   - Change the WhatsApp number in `whatsapp.number` (digits only, with the
     country code, no + or spaces). Every button on the site uses it.
   - Anything marked TODO_CONFIRM is a fact we did not know. While it is
     `null` the site hides it. Replace `null` with the real value to show it.
     Text values use the shape { ar: "...", en: "..." }.
   ========================================================================== */

/** Marker for facts the owner still has to confirm. Hidden from the site while null. */
const TODO_CONFIRM = null;

export const site = {
  name: "YSA 3D Printing",
  shortName: "YSA",

  whatsapp: {
    /** Digits only, international format. */
    number: "963993422476",
    display: "+963 993 422 476",
  },

  instagram: {
    handle: "ysa_3d_printing",
    url: "https://www.instagram.com/ysa_3d_printing/",
  },

  city: { ar: "دمشق، سوريا", en: "Damascus, Syria" } as L,
  /** Used for the LocalBusiness structured data. */
  addressLocality: "Damascus",
  addressCountry: "SY",

  // ---- TODO_CONFIRM: unknown business facts (hidden until filled in) ----

  /** Street address or area, e.g. { ar: "المزة، دمشق", en: "Mazzeh, Damascus" } */
  address: TODO_CONFIRM as L | null,
  /** Opening hours, e.g. { ar: "السبت إلى الخميس، 10 ص - 8 م", en: "Sat to Thu, 10am - 8pm" } */
  openingHours: TODO_CONFIRM as L | null,
  /** Where you deliver, e.g. { ar: "توصيل داخل دمشق وريفها", en: "Delivery within Damascus and its countryside" } */
  deliveryArea: TODO_CONFIRM as L | null,
  /** Usual print turnaround, e.g. { ar: "من يومين إلى خمسة أيام", en: "2 to 5 days" } */
  turnaround: TODO_CONFIRM as L | null,
  /** Year the business started (number), used for "since 20XX". */
  foundedYear: TODO_CONFIRM as number | null,
  /** Number of completed orders (number). Shown in the "Why YSA" stats only when set. */
  ordersCompleted: TODO_CONFIRM as number | null,
  /** Number of happy customers (number). Shown only when set. */
  customersServed: TODO_CONFIRM as number | null,
  /** Largest object you can print in one piece, e.g. "256 x 256 x 256 mm". */
  maxPrintSize: TODO_CONFIRM as string | null,
  /** Contact email, if you want one shown. */
  email: TODO_CONFIRM as string | null,
  /** Are you an official reseller of any brand? Leave null unless you have it in writing. */
  authorizedDealerOf: TODO_CONFIRM as string[] | null,
} as const;

/** The public address of the site (set automatically on Netlify, see vite.config.ts). */
export const SITE_URL: string = typeof __SITE_URL__ === "string" ? __SITE_URL__ : "http://localhost:4173";
