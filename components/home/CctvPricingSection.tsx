import Image from "next/image";
import Link from "next/link";
import type { CctvPackageData } from "@/lib/cctv-packages";

export function CctvPricingSection({
  packages,
}: {
  packages: CctvPackageData[];
}) {
  return (
    <section
      id="cctv-packages"
      className="section-light px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-[var(--orange)]">
            แพ็กเกจกล้องวงจรปิด
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            แพ็กเกจกล้องวงจรปิด เลือกง่าย เปรียบเทียบชัด
          </h2>
          <p className="mt-3 text-[var(--muted)]">
            แบ่งระดับตามจำนวนจุดและความต้องการใช้งาน — เหมาะกับบ้าน หมู่บ้าน
            โรงงาน และโครงการ
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--panel)] shadow-sm ${
                pkg.featured
                  ? "border-[var(--orange)] shadow-[0_16px_40px_rgba(245,124,0,0.14)] lg:-translate-y-2"
                  : "border-[var(--line)]"
              }`}
            >
              {pkg.badge ? (
                <span
                  className={`absolute top-3 left-1/2 z-10 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-semibold text-white ${
                    pkg.featured ? "bg-[var(--orange)]" : "bg-[var(--blue)]"
                  }`}
                >
                  {pkg.badge}
                </span>
              ) : null}

              <div className="flex flex-1 flex-col px-6 py-7 sm:px-7">
                <header>
                  <h3 className="text-xl font-bold text-[var(--foreground)]">
                    {pkg.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {pkg.subtitle}
                  </p>
                </header>

                {pkg.blocks.length > 0 ? (
                  <div className="mt-5 space-y-4">
                    {pkg.blocks.map((block) => (
                      <section
                        key={block.id}
                        className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel-soft)]"
                      >
                        {block.imageUrl ? (
                          <div className="relative aspect-[16/10]">
                            <Image
                              src={block.imageUrl}
                              alt={
                                block.imageAlt || block.heading || pkg.name
                              }
                              fill
                              className="object-cover"
                              sizes="(max-width: 1024px) 100vw, 33vw"
                              quality={75}
                            />
                          </div>
                        ) : null}
                        <div className="space-y-1.5 px-3 py-3">
                          {block.heading ? (
                            <h4 className="text-sm font-semibold text-[var(--blue)]">
                              {block.heading}
                            </h4>
                          ) : null}
                          {block.text ? (
                            <p className="whitespace-pre-wrap text-sm text-[var(--muted)]">
                              {block.text}
                            </p>
                          ) : null}
                        </div>
                      </section>
                    ))}
                  </div>
                ) : null}

                <div className="mt-5 border-b border-[var(--line)] pb-5">
                  <p className="flex items-end gap-1">
                    <span className="text-4xl font-bold tracking-tight text-[var(--blue)]">
                      {pkg.price}
                    </span>
                    <span className="mb-1 text-sm font-medium text-[var(--muted)]">
                      {pkg.unit}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{pkg.note}</p>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--orange)]">
                    สเปกหลัก
                  </p>
                  <dl className="mt-3 space-y-2">
                    {pkg.specs.map((spec, i) => (
                      <div
                        key={`${spec.label}-${i}`}
                        className="flex items-center justify-between gap-3 rounded-lg bg-[var(--panel-soft)] px-3 py-2 text-sm"
                      >
                        <dt className="text-[var(--muted)]">{spec.label}</dt>
                        <dd className="font-semibold text-[var(--foreground)]">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-5 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--orange)]">
                    สิ่งที่รวมในแพ็กเกจ
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm text-[var(--foreground)]">
                    {pkg.features.map((feature, i) => (
                      <li key={`${feature}-${i}`} className="flex gap-2">
                        <span className="mt-0.5 text-[var(--blue)]" aria-hidden>
                          ✓
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/quote"
                  className={`mt-7 inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition ${
                    pkg.featured ? "btn-primary" : "btn-secondary"
                  }`}
                >
                  คำนวณใบเสนอราคา
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--panel-soft)] p-5 text-sm text-[var(--muted)] sm:p-6">
          <p>
            <span className="font-semibold text-[var(--foreground)]">
              หมายเหตุ:
            </span>{" "}
            ราคาเป็นราคาเริ่มต้นโดยประมาณ ขึ้นกับหน้างาน ระยะสายไฟ ความสูงจุดติดตั้ง
            และแบรนด์อุปกรณ์ (เช่น Hikvision / Uniview / HiLook)
            ทีมงานจะประเมินและออกใบเสนอราคาตามจริงหลังสำรวจหน้างาน
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/gallery/cctv"
              className="font-medium text-[var(--blue)] hover:text-[var(--blue-bright)]"
            >
              ดูแกลเลอรี่ผลงาน →
            </Link>
            <Link
              href="/quote"
              className="font-medium text-[var(--orange)] hover:text-[var(--orange-bright)]"
            >
              ขอใบเสนอราคาด่วน →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
