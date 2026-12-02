import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // MDX içerik dosyalarının sunucu tarafında okunması için
  serverExternalPackages: ["gray-matter"],
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };
    return config;
  },
};

export default nextConfig;
