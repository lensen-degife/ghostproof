import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    resolveAlias: {
      "@x402/core/client": "./lib/empty-module.ts",
      "@x402/evm": "./lib/empty-module.ts",
      "@x402/evm/exact/client": "./lib/empty-module.ts",
      "@x402/evm/upto/client": "./lib/empty-module.ts",
      "@x402/svm/exact/client": "./lib/empty-module.ts",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
