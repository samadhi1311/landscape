import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/react-router.ts", "src/next-app.ts", "src/next-pages.ts"],
  format: ["esm"],
  dts: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2022",
  external: [
    "react",
    "react-router",
    "next/navigation",
    "next/router",
    "@hyperreal/landscape-core",
  ],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
