// @ts-check
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// https://astro.build/config
export default defineConfig({
  vite: {
    server: {
      // pnpm hoists packages into the monorepo root .pnpm store;
      // Vite must be allowed to serve those font files over /@fs.
      fs: {
        allow: [root],
      },
    },
  },
  markdown: {
    shikiConfig: {
      theme: "min-light",
    },
  },
});
