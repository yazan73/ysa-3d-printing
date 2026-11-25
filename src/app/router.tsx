import type { RouteRecord } from "vite-react-ssg";
import Root from "./Root";
import { products } from "@/data";

/* Every page exists twice: Arabic at "/..." and English at "/en/...".
   All of them are pre-rendered to real HTML at build time, including one
   page per product, so shared links preview correctly in WhatsApp/Instagram. */

function pages(): RouteRecord[] {
  return [
    { index: true, lazy: () => import("@/pages/Home"), entry: "src/pages/Home.tsx" },
    { path: "printers", lazy: () => import("@/pages/Printers"), entry: "src/pages/Printers.tsx" },
    { path: "filaments", lazy: () => import("@/pages/Filaments"), entry: "src/pages/Filaments.tsx" },
    { path: "custom", lazy: () => import("@/pages/Custom"), entry: "src/pages/Custom.tsx" },
    { path: "order", lazy: () => import("@/pages/Order"), entry: "src/pages/Order.tsx" },
    {
      path: "product/:code",
      lazy: () => import("@/pages/ProductDetail"),
      entry: "src/pages/ProductDetail.tsx",
      getStaticPaths: () => products.map((p) => `product/${p.code}`),
    },
    { path: "design-system", lazy: () => import("@/pages/DesignSystem"), entry: "src/pages/DesignSystem.tsx" },
    // Pre-rendered once as /404 so the host can serve it for unknown addresses.
    { path: "404", lazy: () => import("@/pages/NotFound"), entry: "src/pages/NotFound.tsx" },
    { path: "*", lazy: () => import("@/pages/NotFound"), entry: "src/pages/NotFound.tsx" },
  ];
}

export const routes: RouteRecord[] = [
  { path: "/en", element: <Root />, children: pages() },
  { path: "/", element: <Root />, children: pages() },
];
