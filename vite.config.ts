import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

import site from "./src/data/generated/site.json";

// Fill %SITE_URL% and %SITE_DESCRIPTION% in index.html from config/site.yaml.
const siteTokens = (): Plugin => ({
  name: "site-tokens",
  transformIndexHtml: (html) =>
    html
      .replaceAll("%SITE_URL%", site.siteUrl)
      .replaceAll("%SITE_DESCRIPTION%", site.description.replace(/&/g, "&amp;").replace(/"/g, "&quot;")),
});

export default defineConfig({
  base: site.base,
  plugins: [react(), tailwindcss(), siteTokens()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          markdown: ["react-markdown", "remark-gfm"],
        },
      },
    },
  },
});
