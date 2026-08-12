import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  reactStrictMode: true,
  transpilePackages: [
    "@hyperreal/landscape-core",
    "@hyperreal/landscape-react",
    "@hyperreal/landscape-schema",
  ],
};

export default nextConfig;
