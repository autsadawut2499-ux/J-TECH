import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 2560],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 80, 90],
    // รูปอัปโหลดมี ?v= จาก versionedMediaUrl — cache ได้นานขึ้น
    minimumCacheTTL: 60 * 60 * 24 * 7,
    // Next.js 16: อนุญาต query string บนรูป local (เช่น ?v=timestamp)
    localPatterns: [
      { pathname: "/uploads/**" },
      { pathname: "/images/**" },
    ],
    // Vercel Blob public URLs
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            // ชื่อไฟล์เป็น UUID.webp แล้ว — browser cache ได้; เปลี่ยนรูป = URL ใหม่
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
