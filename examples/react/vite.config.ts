import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const root = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4002,
    strictPort: true,
    fs: { allow: [root] },
  },
  resolve: {
    alias: {
      "@hyperreal/landscape-core": path.join(root, "packages/core/src/index.ts"),
      "@hyperreal/landscape-schema": path.join(root, "packages/schema/src/index.ts"),
      "@hyperreal/landscape-react/react-router": path.join(
        root,
        "packages/react/src/react-router.ts",
      ),
      "@hyperreal/landscape-react": path.join(root, "packages/react/src/index.ts"),
    },
  },
});
