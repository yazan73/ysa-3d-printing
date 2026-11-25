import { site } from "./site";
import type { Faq } from "./types";

/* ==========================================================================
   FAQ
   HONESTY RULE: answers must not promise a delivery time, a delivery area or a
   price. When the owner confirms those facts in src/data/site.ts
   (turnaround, deliveryArea), they are added to the answers automatically.

   TO ADD A QUESTION: copy a block, give it a new unique id, and edit the text.
   ========================================================================== */

const turnaround = site.turnaround;
const delivery = site.deliveryArea;

export const faqs: Faq[] = [
  {
    id: "materials",
    q: { ar: "بأي مواد بتطبعوا؟", en: "Which materials do you print with?" },
    a: {
      ar: "أكتر شي منشتغل بـ PLA للهدايا والديكور، و PETG للقطع العملية، و TPU للقطع المرنة، و ABS/ASA للقطع يلي بتتعرض لحرارة أو شمس. إذا مو متأكد، جرّب \"ساعدني اختار\" أو اسألنا ومننصحك.",
      en: "Mostly PLA for gifts and decor, PETG for working parts, TPU for flexible parts, and ABS/ASA for parts that face heat or sun. Not sure? Try \"Help me choose\", or ask and we'll advise you.",
    },
  },
  {
    id: "timing",
    q: { ar: "قديش بدها الطبعة وقت؟", en: "How long does a print take?" },
    a: {
      ar: `الوقت بيتعلق بحجم القطعة وتفاصيلها وعدد الطلبات عنا. منقلك الوقت المتوقع مع السعر قبل ما نبدأ.${turnaround ? ` بالعادة: ${turnaround.ar}.` : ""}`,
      en: `It depends on the size and detail of the piece and on our queue. We tell you the expected time together with the price before we start.${turnaround ? ` Usually: ${turnaround.en}.` : ""}`,
    },
  },
  {
    id: "delivery",
    q: { ar: "كيف بستلم طلبي؟", en: "How do I receive my order?" },
    a: {
      ar: `منتفق معك على طريقة الاستلام على واتساب حسب مكانك.${delivery ? ` ${delivery.ar}.` : ""}`,
      en: `We agree on how you'll receive it over WhatsApp, depending on where you are.${delivery ? ` ${delivery.en}.` : ""}`,
    },
  },
  {
    id: "files",
    q: { ar: "شو صيغ الملفات يلي بتقبلوها؟", en: "Which file formats do you accept?" },
    a: {
      ar: "منقبل ملفات STL و OBJ و 3MF. وإذا ما عندك ملف، بتكفي صورة أو رسمة أو وصف، ونحنا منجهّز المجسم.",
      en: "We accept STL, OBJ and 3MF files. If you have no file, a photo, a sketch or a description is enough and we prepare the model.",
    },
  },
  {
    id: "colors",
    q: { ar: "فيني اختار اللون؟", en: "Can I choose the colour?" },
    a: {
      ar: "أكيد. شوف جدار الألوان بقسم الفيلامنت واختار، أو قلنا اللون يلي ببالك. توفر الألوان بيتغيّر، فمنأكدلك على واتساب.",
      en: "Of course. Browse the colour wall in the filament section and pick one, or tell us the colour you have in mind. Stock changes, so we confirm it on WhatsApp.",
    },
  },
  {
    id: "price",
    q: { ar: "على شو بيعتمد السعر؟", en: "What does the price depend on?" },
    a: {
      ar: "على حجم القطعة، كمية المادة، وقت الطباعة، نوع المادة، وإذا كانت بدها تصميم من الصفر. ابعتلنا التفاصيل ومنعطيك السعر قبل أي التزام.",
      en: "On the size of the piece, the amount of material, the print time, the material type, and whether it needs designing from scratch. Send us the details and we give you a price before any commitment.",
    },
  },
  {
    id: "characters",
    q: { ar: "بتطبعوا شخصيات معروفة؟", en: "Do you print well-known characters?" },
    a: {
      ar: "منطبع شخصيتك المفضلة عند الطلب. ابعتلنا صورتها على واتساب ومنقلك إذا ممكنة وكيف رح تطلع.",
      en: "We print your favourite character on request. Send us a picture on WhatsApp and we'll tell you whether it's possible and how it will turn out.",
    },
  },
];
