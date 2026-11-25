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
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("three") || id.includes("@react-three")) return "three";
            if (id.includes("gsap") || id.includes("lenis")) return "scroll-engine";
          }
        },
      },
    },
  },
  ssgOptions,
  ssr: { noExternal: ["react-helmet-async"] },
});
