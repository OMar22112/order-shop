import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Real photos live in public/media; uploads in public/uploads. All local.
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [375, 640, 768, 1024, 1280, 1440, 1920],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
