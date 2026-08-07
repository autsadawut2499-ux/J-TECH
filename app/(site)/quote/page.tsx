import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { QuoteWizard } from "@/components/quote/QuoteWizard";
import { getQuoteCatalog } from "@/lib/quote-data";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildPageMetadata({
  title: "คำนวณใบเสนอราคา CCTV / ไม้กั้น",
  description:
    "คำนวณราคาแพ็กเกจ CCTV ไม้กั้น และบริการเสริมแบบเรียลไทม์ พร้อมสร้างใบเสนอราคาดาวน์โหลด PDF ได้ทันที จาก JT Absolute",
  path: "/quote",
  keywords: [
    "ใบเสนอราคา CCTV",
    "คำนวณราคาไม้กั้น",
    "Gate Barrier",
    "JT Absolute",
  ],
});

export default async function QuotePage() {
  const { items, settings } = await getQuoteCatalog();

  return (
    <>
      <PageBanner
        eyebrow="Smart Quotation"
        title="ใบเสนอราคาอัจฉริยะ"
        description={settings.introNote}
      />
      <section className="section-light px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <QuoteWizard items={items} settings={settings} />
        </div>
      </section>
    </>
  );
}
