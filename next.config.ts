import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mixing several songs can take a minute; the default 30 s proxy timeout cut long mixes off
  experimental: { proxyTimeout: 300_000 },
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: "/static/:path*",
        destination: `${backendUrl}/static/:path*`,
      },
    ];
  },
};

export default nextConfig;
