import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { ViteReactSSGOptions } from "vite-react-ssg";

// The public address of the site. Netlify sets URL automatically at build time.
// Override with VITE_SITE_URL when a custom domain is connected.
const siteUrl = (process.env.VITE_SITE_URL || process.env.URL || "http://localhost:4173").replace(/\/$/, "");

const ssgOptions: ViteReactSSGOptions = {
  script: "async",
  formatting: "none",
  dirStyle: "nested",
  beastiesOptions: false,
  concurrency: 8,
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  define: { __SITE_URL__: JSON.stringify(siteUrl) },
  build: {
    target: "es2020",
    cssCodeSplit: false,
    // No manual chunk grouping: Rollup splits by dynamic import, so three.js and
    // GSAP stay out of the first load. (Grouping by folder name once pulled
    // shared React code into the three.js chunk and loaded it on every page.)
    chunkSizeWarningLimit: 1000,
  },
  ssgOptions,
  ssr: { noExternal: ["react-helmet-async"] },
});
