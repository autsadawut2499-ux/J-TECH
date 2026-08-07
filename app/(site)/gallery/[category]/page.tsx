import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/layout/PageBanner";
import { PortfolioGallery } from "@/components/gallery/PortfolioGallery";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getManagedGalleryImages } from "@/lib/site-assets";
import {
  GALLERY_CATEGORY_PATHS,
  categoryLabel,
  resolveGalleryCategory,
  type GalleryCategory,
} from "@/lib/work-gallery";

export const revalidate = 60;
export const dynamicParams = true;

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return GALLERY_CATEGORY_PATHS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category: raw } = await params;
  const filter = resolveGalleryCategory(raw);
  if (filter === "all") {
    return buildPageMetadata({
      title: "แกลเลอรี่ผลงาน CCTV Gate Barrier",
      description:
        "รวมผลงานติดตั้ง CCTV ไม้กั้น และ Access Control จากบริษัท เจที แอบโซลูท จำกัด",
      path: "/gallery",
    });
  }

  const label = categoryLabel(filter as GalleryCategory);
  const images = await getManagedGalleryImages();
  const cover = images.find((image) => image.category === filter)?.src;

  return buildPageMetadata({
    title: `แกลเลอรี่${label} — ผลงานติดตั้งจริง`,
    description: `รวมผลงานติดตั้ง${label} จากบริษัท เจที แอบโซลูท จำกัด สำหรับโรงงาน หมู่บ้าน และองค์กร`,
    path: `/gallery/${filter}`,
    image: cover,
    imageAlt: `ผลงาน${label} | JT Absolute`,
    keywords: [label, "ผลงาน JT Absolute", "แกลเลอรี่", "ขอนแก่น"],
  });
}

export default async function GalleryCategoryPage({ params }: Props) {
  const { category: raw } = await params;
  const filter = resolveGalleryCategory(raw);
  if (filter === "all") notFound();

  const category = filter as GalleryCategory;
  const label = categoryLabel(category);
  const images = await getManagedGalleryImages();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "หน้าหลัก", path: "/" },
          { name: "แกลเลอรี่", path: "/gallery" },
          { name: label, path: `/gallery/${category}` },
        ])}
      />
      <PageBanner
        eyebrow="Portfolio / Gallery"
        title={`แกลเลอรี่${label}`}
        description={`ผลงานติดตั้ง${label} — กรองดูหมวดอื่นได้จากปุ่มด้านล่าง`}
      />
      <section className="section-light px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <PortfolioGallery
            images={images}
            initialFilter={category}
            showIntro={false}
            syncUrl
          />
        </div>
      </section>
    </>
  );
}
