import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { AdminLoginButton } from "@/components/layout/AdminLoginButton";
import { PageBanner } from "@/components/layout/PageBanner";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "ติดต่อเรา — IT Outsource · CCTV · ขอนแก่น",
  description:
    "ติดต่อบริษัท เจที แอบโซลูท จำกัด โทร 084-1906030 LINE @JTABSOLUTE หรือกรอกฟอร์มขอใบเสนอราคา IT Outsource / CCTV ขอนแก่นและภาคอีสาน",
  path: "/contact",
  keywords: [
    "ติดต่อ JT Absolute",
    "ขอใบเสนอราคา",
    "LINE @JTABSOLUTE",
    "CCTV ขอนแก่น",
    "IT Outsource ขอนแก่น",
  ],
});

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      <PageBanner
        eyebrow="ติดต่อเรา"
        title="ข้อมูลบริษัทและช่องทางติดต่อ"
        description="พร้อมให้คำปรึกษา IT Outsource, Network, CCTV, Access Control และ Gate Barrier"
      />

      <section
        className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2"
        aria-labelledby="contact-details-heading"
      >
        <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 text-[var(--foreground)] shadow-sm">
          <h2 id="contact-details-heading" className="text-xl font-semibold">
            ช่องทางติดต่อหลัก
          </h2>
          <p>
            <span className="font-medium text-[var(--blue)]">
              บริษัท / แบรนด์:
            </span>{" "}
            J-TECH / JT Absolute
          </p>
          <p>
            <span className="font-medium text-[var(--blue)]">โทร:</span>{" "}
            <a href="tel:0841906030" className="hover:text-[var(--blue)]">
              084-1906030
            </a>
          </p>
          <p>
            <span className="font-medium text-[var(--blue)]">LINE ID:</span>{" "}
            @JTABSOLUTE
          </p>
          <p>
            <span className="font-medium text-[var(--blue)]">
              แพ็กเกจเริ่มต้น:
            </span>{" "}
            4,990 บาท/เดือน
          </p>
          <a
            href="https://line.me/R/ti/p/@JTABSOLUTE"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex rounded-lg px-4 py-2 text-sm font-semibold transition"
          >
            ทัก LINE เลย
          </a>
          <div className="pt-2">
            <AdminLoginButton />
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            ฟอร์มขอใบเสนอราคา
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            กรอกข้อมูลสั้นๆ ทีมงานจะติดต่อกลับโดยเร็ว
          </p>
          <div className="mt-6">
            <ContactForm source="contact" />
          </div>
        </div>
      </section>
    </div>
  );
}
