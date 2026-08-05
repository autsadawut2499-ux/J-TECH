import Image from "next/image";
import Link from "next/link";
import { workShowcaseItems } from "@/lib/work-showcase";

type Props = {
  images?: Record<string, string>;
};

export function WorkHighlights({ images = {} }: Props) {
  return (
    <section
      id="work-showcase"
      className="border-y border-[var(--line)] bg-[var(--panel-soft)] px-5 py-16 sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[var(--orange)]">
            OUR SOLUTIONS & EXPERTISE
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            ผลิตภัณฑ์และระบบรักษาความปลอดภัยมาตรฐานองค์กร
          </h2>
          <p className="mt-3 text-[var(--muted)]">
            ยกระดับความปลอดภัยให้ธุรกิจของคุณด้วยโซลูชันครบวงจร ทั้งระบบกล้องวงจรปิด
            CCTV, ไม้กั้นรถยนต์อัจฉริยะ และ Access Control ควบคุมการเข้า-ออก —
            คลิกดูแกลเลอรี่ผลงานจริงในแต่ละหมวดหมู่ได้ทันที
          </p>
        </div>

        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
          {workShowcaseItems.map((item) => {
            const imageSrc = images[item.slug];
            return (
              <Link
                key={item.slug}
                href={item.galleryHref}
                className="showcase-card group relative flex w-[min(85vw,320px)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)] md:w-auto"
              >
                {imageSrc ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={imageSrc}
                      alt={`${item.title} — ${item.stat} | ผลงาน JT Absolute`}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      sizes="(max-width: 768px) 85vw, 33vw"
                      quality={75}
                      loading="lazy"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--blue)]">
                    {item.stat}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-[var(--foreground)] transition group-hover:text-[var(--blue)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">
                    {item.summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-[var(--orange)] transition group-hover:gap-2 group-hover:text-[var(--orange-bright)]">
                    ดูแกลเลอรี่หมวดนี้
                    <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
