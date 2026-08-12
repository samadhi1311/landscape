import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

export default defineConfig({
  server: {
    port: 4001,
    strictPort: true,
    fs: { allow: [root] },
  },
  resolve: {
    alias: {
      "@hyperreal/landscape-core": path.join(root, "packages/core/src/index.ts"),
      "@hyperreal/landscape-schema": path.join(root, "packages/schema/src/index.ts"),
    },
  },
});
