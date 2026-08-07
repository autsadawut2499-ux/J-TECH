import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PortfolioGallery } from "@/components/gallery/PortfolioGallery";
import { buildPageMetadata } from "@/lib/seo";
import { getManagedGalleryImages } from "@/lib/site-assets";
import { resolveGalleryCategory } from "@/lib/work-gallery";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "แกลเลอรี่ผลงาน CCTV · Gate Barrier · Access Control",
  description:
    "รวมผลงานติดตั้งกล้องวงจรปิด ไม้กั้นรถยนต์ และ Access Control จากบริษัท เจที แอบโซลูท จำกัด — กรองดูตามหมวดหมู่ได้ในหน้าเดียว",
  path: "/gallery",
  keywords: [
    "แกลเลอรี่ผลงาน",
    "CCTV",
    "Gate Barrier",
    "Access Control",
    "ผลงานขอนแก่น",
  ],
});

type Props = {
  searchParams: Promise<{ cat?: string }>;
};

export default async function GalleryPage({ searchParams }: Props) {
  const params = await searchParams;
  const initialFilter = resolveGalleryCategory(params.cat);
  const images = await getManagedGalleryImages();

  return (
    <>
      <PageBanner
        eyebrow="Portfolio / Gallery"
        title="แกลเลอรี่ผลงาน"
        description="ดูผลงานติดตั้งกล้องวงจรปิดและไม้กั้นรถยนต์ในหน้าเดียว กรองหมวดหมู่ได้ตามต้องการ"
      />
      <section className="section-light px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <PortfolioGallery
            images={images}
            initialFilter={initialFilter}
            showIntro={false}
            syncUrl
          />
        </div>
      </section>
    </>
  );
}
