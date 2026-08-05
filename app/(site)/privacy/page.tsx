import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "นโยบายความเป็นส่วนตัว",
  description:
    "นโยบายความเป็นส่วนตัวของบริษัท เจที แอบโซลูท จำกัด เกี่ยวกับการเก็บและใช้ข้อมูลติดต่อจากเว็บไซต์",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageBanner
        eyebrow="Legal"
        title="นโยบายความเป็นส่วนตัว"
        description="เราให้ความสำคัญกับข้อมูลส่วนบุคคลของลูกค้าและผู้เยี่ยมชมเว็บไซต์"
      />
      <section className="section-light px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-6 text-sm leading-relaxed text-[var(--muted)]">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            การเก็บและใช้ข้อมูล
          </h2>
          <p>
            บริษัท เจที แอบโซลูท จำกัด (“เรา”) เก็บรวบรวมข้อมูลที่ท่านกรอกผ่านแบบฟอร์มติดต่อ
            หรือระบบใบเสนอราคาบนเว็บไซต์ เช่น ชื่อ เบอร์โทร อีเมล ที่อยู่ และรายละเอียดงาน
            เพื่อใช้ในการติดต่อกลับ เสนอราคา และให้บริการที่เกี่ยวข้องเท่านั้น
          </p>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            การเปิดเผยข้อมูล
          </h2>
          <p>
            เราจะไม่ขายหรือเปิดเผยข้อมูลส่วนบุคคลของท่านแก่บุคคลภายนอกโดยไม่จำเป็น
            เว้นแต่ได้รับความยินยอม หรือมีหน้าที่ตามกฎหมาย
          </p>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            ช่องทางติดต่อ
          </h2>
          <p>
            หากต้องการสอบถามเกี่ยวกับข้อมูลส่วนบุคคลของท่าน สามารถติดต่อเราได้ที่
            โทร 084-1906030 หรือ LINE @JTABSOLUTE
          </p>
        </div>
      </section>
    </>
  );
}
