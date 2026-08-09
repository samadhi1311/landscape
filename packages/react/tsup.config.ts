import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2022",
  external: ["react", "react-router", "@hyperreal/landscape-core"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
