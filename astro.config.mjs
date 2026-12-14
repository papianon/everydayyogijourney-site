// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// SITE_URL: the canonical origin (set per Vercel environment; production = https://everydayyogijourney.com).
const site = process.env.SITE_URL || "https://everydayyogijourney.com";

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  compressHTML: true,
  prefetch: false,
  integrations: [sitemap({ filter: (page) => !/\/404\/?$/.test(page) })],
});
