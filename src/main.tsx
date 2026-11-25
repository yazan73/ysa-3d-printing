import { matchRoutes } from "react-router-dom";
import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./app/router";
import "./i18n";
import "./styles/globals.css";

export const createRoot = ViteReactSSG(
  { routes, basename: import.meta.env.BASE_URL, future: { v7_relativeSplatPath: true, v7_fetcherPersist: true, v7_normalizeFormMethod: true, v7_partialHydration: true, v7_skipActionErrorRevalidation: true } },
  ({ isClient }) => {
    if (!isClient) return;
    // The host serves 404.html for unknown addresses. If the address actually
    // belongs to a real page type (for example an unknown /product/CODE, which
    // shows "not found" with similar items), render fresh instead of hydrating
    // the 404 markup, so the two never mismatch.
    const root = document.getElementById("root");
    if (root && document.documentElement.hasAttribute("data-fallback")) {
      const matches = matchRoutes(routes as never, window.location) ?? [];
      const last = matches[matches.length - 1]?.route as { path?: string } | undefined;
      if (last && last.path !== "*" && last.path !== "404") {
        document.querySelectorAll("[data-server-rendered]").forEach((el) => el.removeAttribute("data-server-rendered"));
        root.innerHTML = "";
      }
    }
  },
);
