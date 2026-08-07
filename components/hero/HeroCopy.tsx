import Link from "next/link";

/** Hero copy — CSS motion แทน framer-motion เพื่อลด JS บน LCP */
export function HeroCopy() {
  return (
    <div className="hero-copy-animate max-w-xl text-left lg:max-w-2xl">
      <p className="hero-text-shadow hero-reveal hero-reveal--1 mb-4 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[var(--orange-bright)] sm:text-base">
        <span className="h-px w-8 bg-[var(--orange-bright)]" />
        บริษัท เจที แอบโซลูท จำกัด
      </p>

      <h1 className="hero-text-shadow text-balance text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-[3.35rem] lg:leading-[1.15]">
        <span className="inline-flex flex-wrap gap-x-[0.35em] gap-y-1">
          <span className="hero-reveal hero-reveal--2 inline-block">
            ยกระดับ
          </span>
          <span className="hero-reveal hero-reveal--3 inline-block">
            ระบบไอทีองค์กร
          </span>
          <span className="hero-reveal hero-reveal--4 inline-block">
            ให้เสถียร
          </span>
          <span className="hero-reveal hero-reveal--5 inline-block text-[#b8e0ff]">
            ปลอดภัย
          </span>
          <span className="hero-reveal hero-reveal--6 inline-block">
            ไร้สะดุด
          </span>
        </span>
      </h1>

      <p className="hero-text-shadow hero-reveal hero-reveal--7 mt-5 max-w-lg text-base leading-relaxed text-white/95 sm:text-lg">
        IT Outsource สำหรับองค์กร/โครงการ เริ่มต้นเพียง{" "}
        <span className="font-semibold text-[var(--orange-bright)]">
          4,990 บาท/เดือน
        </span>{" "}
        พร้อมงานติดตั้ง CCTV, ไม้กั้นรถยนต์ และ Access Control ครบวงจร
      </p>

      <div className="hero-reveal hero-reveal--8 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link href="/services" className="hero-btn hero-btn--primary">
          <span className="hero-btn__label">ดูบริการทั้งหมด</span>
        </Link>
        <Link href="/#contact" className="hero-btn hero-btn--ghost">
          <span className="hero-btn__label">ติดต่อเรา</span>
        </Link>
      </div>
    </div>
  );
}
