import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
  async rewrites() {
    return [
      { source: "/about", destination: "/p/about" },
      { source: "/contact", destination: "/p/contact" },
      { source: "/faq", destination: "/p/faq" },
      { source: "/privacy", destination: "/p/privacy" },
      { source: "/terms", destination: "/p/terms" },
      { source: "/disclaimer", destination: "/p/disclaimer" },
      { source: "/coaches", destination: "/p/coaches" },
      { source: "/sources", destination: "/p/sources" },
    ];
  },
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
    ];
  },
};

export default nextConfig;
