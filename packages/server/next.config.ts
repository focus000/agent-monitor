import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@agent-monitor/shared"],
  serverExternalPackages: ["better-sqlite3", "ws"],
};

export default nextConfig;
