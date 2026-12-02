import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Turbopack rooted on this package (parent monorepo also has a lockfile).
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
