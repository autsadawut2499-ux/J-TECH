import type { Metadata } from "next";
import { HeroSection } from "@/components/hero/HeroSection";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { CctvPricingSection } from "@/components/home/CctvPricingSection";
import { HomeContact } from "@/components/home/HomeContact";
import { HomeGallerySection } from "@/components/home/HomeGallerySection";
import { ProjectsSection } from "@/components/home/ProjectsSection";
import { ServicesPreview } from "@/components/home/ServicesPreview";
import { WhyUs } from "@/components/home/WhyUs";
import { WorkHighlights } from "@/components/home/WorkHighlights";
import { isPlaceholderMediaUrl } from "@/lib/media-url";
import { buildPageMetadata, SITE_LEGAL_NAME, SITE_NAME } from "@/lib/seo";
import {
  getManagedGalleryImages,
  getResolvedCaseStudies,
  getSiteAssetMap,
} from "@/lib/site-assets";
import { getHomeCctvPackages } from "@/lib/cctv-packages.server";

export const revalidate = 60;

const homeMeta = buildPageMetadata({
  title: `${SITE_NAME} | IT Outsource 4,990 บาท/เดือน · CCTV · Gate Barrier`,
  description: `${SITE_LEGAL_NAME} — IT Outsource เริ่มต้น 4,990 บาท/เดือน พร้อมติดตั้ง CCTV, Access Control และ Gate Barrier สำหรับองค์กรและโครงการ`,
  path: "/",
  keywords: [
    "IT Outsource",
    "CCTV ขอนแก่น",
    "Gate Barrier",
    "Access Control",
    "เจที แอบโซลูท",
    "JT Absolute",
  ],
});

export const metadata: Metadata = {
  ...homeMeta,
  title: {
    absolute: `${SITE_NAME} | IT Outsource 4,990 บาท/เดือน · CCTV · Gate Barrier`,
  },
};

const DEFAULT_HERO = "/images/hero-smart-city-hd.webp";

export default async function HomePage() {
  const [projects, assets, galleryImages, packages] = await Promise.all([
    getResolvedCaseStudies({ mode: "card", limit: 8 }),
    getSiteAssetMap(),
    // ส่งทุกรูปเข้าแกลเลอรี่ย่อ — limit=6 ตัดตอนแสดงหลังกรองหมวด (กันหมวดอื่นขึ้น 0)
    getManagedGalleryImages(),
    getHomeCctvPackages(),
  ]);

  const heroSrcRaw = assets.hero || DEFAULT_HERO;
  const heroSrc = isPlaceholderMediaUrl(heroSrcRaw)
    ? DEFAULT_HERO
    : heroSrcRaw;

  const serviceImages = {
    "it-outsource": assets["service:home:it-outsource"],
    security: assets["service:home:security"],
    software: assets["service:home:software"],
  };

  const showcaseImages = {
    cctv: assets["showcase:cctv"],
    "gate-barrier": assets["showcase:gate-barrier"],
    "access-control": assets["showcase:access-control"],
  };

  return (
    <>
      <HeroSection heroSrc={heroSrc} />
      <BrandMarquee />
      <ServicesPreview images={serviceImages} />
      <WhyUs />
      <CctvPricingSection packages={packages} />
      <ProjectsSection projects={projects} />
      <WorkHighlights images={showcaseImages} />
      <HomeGallerySection images={galleryImages} />
      <HomeContact />
    </>
  );
}
