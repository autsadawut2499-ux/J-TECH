"use client";

import Image from "next/image";
import { useState } from "react";

const blocks = [
  {
    id: "it-outsource",
    title: "IT Outsource & Network",
    desc: "ดูแลระบบไอทีองค์กรแบบรายเดือน เริ่มต้น 4,990 บาท ช่วยลดต้นทุนจ้างประจำ คุมงบได้ชัด และระบบทำงานต่อเนื่อง",
    points: [
      "แพ็กเกจเริ่มต้น 4,990 บาท/เดือน",
      "Network / Server / Helpdesk",
      "เหมาะกับองค์กรและโครงการ",
    ],
    details: [
      "ทีมดูแลระบบเครือข่าย เซิร์ฟเวอร์ และ Helpdesk แบบรายเดือน",
      "วางแผนงบประมาณล่วงหน้า ลดภาระจ้างพนักงานไอทีประจำ",
      "รองรับองค์กร สำนักงาน และโครงการที่ต้องการความต่อเนื่องของระบบ",
      "ติดตามปัญหาและรายงานสถานะการดูแลอย่างโปร่งใส",
    ],
  },
  {
    id: "security",
    title: "CCTV / Access Control / Gate Barrier",
    desc: "ติดตั้งระบบความปลอดภัยครบวงจร ตั้งแต่กล้องวงจรปิด ประตูเข้าออก ไปจนถึงไม้กั้นรถยนต์ทางเข้าโครงการ",
    points: [
      "CCTV โรงงาน / หมู่บ้าน / โครงการ",
      "Access Control",
      "Gate Barrier ทางเข้า-ออก",
    ],
    details: [
      "ออกแบบจุดติดตั้ง CCTV ตามพื้นที่เสี่ยงและขนาดโครงการจริง",
      "เชื่อม Access Control กับกล้องและไม้กั้นเพื่อคุมทางเข้า-ออกจากจุดเดียว",
      "ติดตั้ง Gate Barrier สำหรับหมู่บ้านและโครงการ พร้อมตู้ควบคุม",
      "ทดสอบระบบ ส่งมอบ และอบรมการใช้งานหลังติดตั้ง",
    ],
  },
  {
    id: "software",
    title: "Software & Program Development",
    subtitle: "บริการเขียนซอฟต์แวร์และโปรแกรม",
    desc: "รับพัฒนาซอฟต์แวร์ แอปพลิเคชัน และเขียนโปรแกรมตามความต้องการขององค์กร เพื่อช่วยขับเคลื่อนและเพิ่มประสิทธิภาพธุรกิจ",
    points: [
      "Custom Software / Web Application",
      "เขียนโปรแกรมและเชื่อมต่อระบบ (API Integration)",
      "ระบบอัตโนมัติสำหรับธุรกิจ (Automation Tools)",
    ],
    details: [
      "วิเคราะห์ความต้องการและออกแบบระบบให้เข้ากับกระบวนการทำงานขององค์กร",
      "พัฒนาเว็บแอป / ซอฟต์แวร์เฉพาะทาง พร้อม UI ที่ใช้งานจริงในหน้างาน",
      "เชื่อมต่อ API กับระบบเดิม เช่น ฐานข้อมูล บัญชี หรือระบบความปลอดภัย",
      "สร้างเครื่องมืออัตโนมัติช่วยลดงานซ้ำซ้อนและเพิ่มความเร็วในการดำเนินงาน",
    ],
  },
];

type Props = {
  images?: Record<string, string>;
};

export function ServicesPreview({ images = {} }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section id="services" className="section-light px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[var(--orange)]">Services</p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            บริการหลักของเรา
          </h2>
          <p className="mt-3 text-[var(--muted)]">
            โซลูชันด้านความปลอดภัยและระบบไอทีครบวงจร ตอบโจทย์ทุกองค์กรอย่างมืออาชีพ
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blocks.map((block) => {
            const open = expandedId === block.id;
            const imageSrc = images[block.id];
            return (
              <article
                key={block.id}
                className="service-card group glass-panel flex h-full flex-col overflow-hidden rounded-2xl transition hover:-translate-y-1"
              >
                {imageSrc ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={imageSrc}
                      alt={`${block.title}${block.subtitle ? ` — ${block.subtitle}` : ""} | บริการ JT Absolute`}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={75}
                      loading="lazy"
                    />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col p-7">
                  <h3 className="text-xl font-semibold text-[var(--blue)]">
                    {block.title}
                  </h3>
                  {block.subtitle ? (
                    <p className="mt-1 text-sm font-medium text-[var(--orange)]">
                      {block.subtitle}
                    </p>
                  ) : null}
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {block.desc}
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-[var(--foreground)]">
                    {block.points.map((point) => (
                      <li key={point}>
                        <span className="text-[var(--orange)]">•</span> {point}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() =>
                        setExpandedId((current) =>
                          current === block.id ? null : block.id,
                        )
                      }
                      className="service-more-btn text-sm font-semibold text-[var(--orange)] transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
                    >
                      {open ? "ย่อรายละเอียด" : "ดูเพิ่มเติม"}
                      <span aria-hidden className="ml-1">
                        {open ? "↑" : "→"}
                      </span>
                    </button>

                    <div
                      className={`service-details grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        open
                          ? "mt-4 grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="rounded-xl border border-[var(--line)] bg-[var(--panel-soft)] p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--blue)]">
                            รายละเอียดเชิงลึก
                          </p>
                          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[var(--muted)]">
                            {block.details.map((item) => (
                              <li key={item} className="flex gap-2">
                                <span
                                  className="mt-0.5 text-[var(--orange)]"
                                  aria-hidden
                                >
                                  ✓
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
