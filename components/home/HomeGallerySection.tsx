import Link from "next/link";
import { PortfolioGallery } from "@/components/gallery/PortfolioGallery";
import type { GalleryImage } from "@/lib/work-gallery";

export function HomeGallerySection({ images }: { images: GalleryImage[] }) {
  return (
    <section
      id="gallery"
      className="section-light px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <PortfolioGallery images={images} limit={6} />
        <div className="mt-8">
          <Link
            href="/gallery"
            className="inline-flex text-sm font-semibold text-[var(--blue)] hover:text-[var(--blue-bright)]"
          >
            ดูแกลเลอรี่ผลงานทั้งหมด →
          </Link>
        </div>
      </div>
    </section>
  );
}
