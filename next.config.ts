import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: 'build',
  output: 'export',
  experimental: {
    agentUpgrade: 'security',
  },
};

export default nextConfig;
