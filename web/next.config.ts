import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't recreate web/AGENTS.md; the root CLAUDE.md points agents at node_modules/next/dist/docs/.
  agentRules: false,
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
