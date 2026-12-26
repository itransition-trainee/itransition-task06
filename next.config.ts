import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
  },
  outputFileTracingIncludes: {
    "/api/**": ["./data/**/*"],
  },
  agentRules: false,
}

export default nextConfig
