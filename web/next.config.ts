import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't recreate web/AGENTS.md; the root CLAUDE.md points agents at node_modules/next/dist/docs/.
  agentRules: false,
  reactCompiler: true,
  typedRoutes: true,
  // Data is cached with "use cache" (lib/queries.ts); request data (session, searchParams) streams behind Suspense.
  cacheComponents: true,
  partialPrefetching: true,
  logging: {
    browserToTerminal: true,
  },
  experimental: {
    typedEnv: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
