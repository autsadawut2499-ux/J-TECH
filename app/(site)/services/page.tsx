import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildPageMetadata,
  serviceImageAlt,
  servicesCatalogJsonLd,
} from "@/lib/seo";
import { getSiteAssetMap } from "@/lib/site-assets";

export const metadata: Metadata = buildPageMetadata({
  title: "บริการของเรา — IT Outsource CCTV Gate Barrier",
  description:
    "บริการ IT Outsource, Network, CCTV, Access Control และ Gate Barrier จากบริษัท เจที แอบโซลูท จำกัด",
  path: "/services",
  keywords: [
    "IT Outsourcing",
    "CCTV",
    "Access Control",
    "Gate Barrier",
    "Network Server",
  ],
});

export const revalidate = 60;

const services = [
  {
    key: "it-outsourcing",
    title: "IT Outsourcing",
    desc: "บริหารงานไอทีด้วยทีมผู้เชี่ยวชาญ ลดต้นทุนจ้างประจำ เพิ่มความต่อเนื่องของระบบ",
  },
  {
    key: "network",
    title: "Network / Server",
    desc: "ออกแบบและดูแลโครงสร้างเครือข่าย เซิร์ฟเวอร์ ให้เสถียรและขยายได้ตามองค์กร",
  },
  {
    key: "cctv",
    title: "CCTV",
    desc: "ติดตั้งกล้องวงจรปิดคุณภาพสูง ครอบคลุมโรงงาน หมู่บ้าน และอาคารสำนักงาน",
  },
  {
    key: "access-control",
    title: "Access Control",
    desc: "ระบบควบคุมการเข้าออก ประตูคีย์การ์ด และบันทึกสิทธิ์ผู้ใช้งาน",
  },
  {
    key: "gate-barrier",
    title: "Gate Barrier",
    desc: "ไม้กั้นรถยนต์และระบบบริหารยานพาหนะสำหรับหมู่บ้านและโครงการขนาดใหญ่",
  },
  {
    key: "security-integration",
    title: "Security Integration",
    desc: "เชื่อมโยงระบบความปลอดภัยเข้าด้วยกัน ให้ดูแลและตรวจสอบได้จากจุดเดียว",
  },
];

export default async function ServicesPage() {
  const assets = await getSiteAssetMap();

  return (
    <div className="min-h-screen">
      <JsonLd
        data={servicesCatalogJsonLd(
          services.map((service) => ({
            title: service.title,
            description: service.desc,
          })),
        )}
      />
      <PageBanner
        eyebrow="บริการของเรา"
        title="บริการทั้งหมดของเรา"
        description="รวมบริการด้านไอทีและระบบความปลอดภัยครบวงจร ออกแบบเพื่อการใช้งานจริงอย่างมีประสิทธิภาพ"
      />

      <section
        className="mx-auto max-w-6xl px-5 py-16 sm:px-8"
        aria-labelledby="services-list-heading"
      >
        <h2 id="services-list-heading" className="sr-only">
          รายการบริการทั้งหมด
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const imageSrc = assets[`service:page:${service.key}`];
            return (
              <article
                key={service.title}
                className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-sm"
              >
                <div className="relative h-36 overflow-hidden">
                  {imageSrc ? (
                    <Image
                      src={imageSrc}
                      alt={serviceImageAlt(service.title, service.desc)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={75}
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full bg-gradient-to-br from-[var(--deep-blue)] via-[var(--blue)] to-[var(--light-blue-soft)]" />
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-[var(--foreground)]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {service.desc}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-12">
          <Link
            href="/contact"
            className="btn-primary inline-flex rounded-lg px-6 py-3 font-semibold transition"
          >
            ขอใบเสนอราคาด่วน
          </Link>
        </div>
      </section>
    </div>
  );
}
