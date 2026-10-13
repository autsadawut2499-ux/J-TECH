import Link from "next/link";
import { AdminLoginButton } from "@/components/layout/AdminLoginButton";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { phoneTelHref } from "@/lib/site-contact";

const serviceLinks = [
  { href: "/gallery/cctv", label: "ระบบ CCTV" },
  { href: "/gallery/gate-barrier", label: "ไม้กั้นรถยนต์" },
  { href: "/gallery/access-control", label: "Access Control" },
  { href: "/#services", label: "IT Outsource" },
];

const quickLinks = [
  { href: "/", label: "หน้าแรก" },
  { href: "/#projects", label: "ผลงานและความสำเร็จ" },
  { href: "/gallery", label: "แกลเลอรี่ผลงาน" },
  { href: "/#why-us", label: "เกี่ยวกับเรา" },
  { href: "/#contact", label: "ติดต่อเรา" },
];

type Props = {
  logoSrc?: string;
  phone?: string;
  lineUrl?: string;
  mainEmail?: string;
  salesEmail?: string;
  supportEmail?: string;
};

export function Footer({
  logoSrc,
  phone = "",
  lineUrl = "",
  mainEmail = "",
  salesEmail = "",
  supportEmail = "",
}: Props) {
  const year = new Date().getFullYear();
  const displayPhone = phone || "084-1906030";
  const displayLine =
    lineUrl || "https://line.me/R/ti/p/@JTABSOLUTE";
  const phoneHref = phoneTelHref(displayPhone) || "tel:0841906030";
  const displayMainEmail = mainEmail || "info@jt-absolute.com";
  const displaySalesEmail = salesEmail || "Sales@jt-absolute.com";
  const displaySupportEmail = supportEmail || "Support@jt-absolute.com";

  return (
    <footer className="bg-[#02060f] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {/* Column 1 — Brand */}
        <div>
          <SiteLogo variant="footer" src={logoSrc} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            โซลูชันด้านความปลอดภัยและระบบไอทีครบวงจร
            ตอบโจทย์องค์กรและโครงการอย่างมืออาชีพ
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={displayLine}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LINE Official"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/8 text-[#06C755] transition hover:bg-white/14"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                <path d="M19.365 9.863c.349 0 .63.28.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.28.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.28.63.63 0 .349-.281.63-.63.63h-2.386a.63.63 0 0 1-.63-.63V9.863c0-.35.281-.63.63-.63zm-4.126 3.81a.63.63 0 0 1-.63.63h-1.755a.63.63 0 0 1-.63-.63V9.863c0-.35.281-.63.63-.63h.001c.348 0 .63.28.63.63v2.88h1.124a.63.63 0 0 1 .63.63zm-4.25-.001a.63.63 0 0 1-.63.63H8.604a.63.63 0 0 1-.63-.63V9.863c0-.35.281-.63.63-.63s.63.28.63.63v3.18h.001c.349 0 .63.28.63.629zm-3.168 0a.63.63 0 0 1-.63.63H5.436a.63.63 0 0 1-.63-.63V9.863c0-.35.281-.63.63-.63s.63.28.63.63v3.809zM12 2C6.477 2 2 6.025 2 11c0 4.418 3.905 8.086 9.17 8.86-.12.89-.73 3.3-.837 3.81-.13.63.231.623.486.453.202-.136 3.22-2.126 4.44-3.647C20.55 19.26 22 15.89 22 11c0-4.975-4.477-9-10-9z" />
              </svg>
            </a>
            <a
              href={phoneHref}
              aria-label="โทรหาเรา"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/8 text-[var(--light-blue-soft)] transition hover:bg-white/14"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                <path d="M6.62 10.79a15.15 15.15 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V21a1 1 0 0 1-1 1C10.4 22 2 13.6 2 3a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
              </svg>
            </a>
            <a
              href="/quote"
              aria-label="ใบเสนอราคา"
              className="grid h-10 w-10 place-items-center rounded-full bg-white/8 text-[var(--orange-bright)] transition hover:bg-white/14"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm1 13H9v-2h6v2zm0-4H9v-2h6v2zm-1-5V3.5L18.5 9H14z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2 — Services */}
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">
            บริการของเรา
          </p>
          <nav className="mt-4 flex flex-col gap-2.5">
            {serviceLinks.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                className="text-sm text-white/65 transition hover:text-[var(--orange-bright)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Column 3 — Quick links */}
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">
            ลิงก์ด่วน
          </p>
          <nav className="mt-4 flex flex-col gap-2.5">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-white/65 transition hover:text-[var(--light-blue-soft)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Column 4 — Contact */}
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">
            ข้อมูลติดต่อ
          </p>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            <li>
              <span className="block text-xs text-white/40">โทรศัพท์</span>
              <a
                href={phoneHref}
                className="text-white/85 transition hover:text-[var(--orange-bright)]"
              >
                {displayPhone}
              </a>
            </li>
            <li>
              <span className="block text-xs text-white/40">LINE</span>
              <a
                href={displayLine}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/85 transition hover:text-[#06C755]"
              >
                @JTABSOLUTE
              </a>
            </li>
            <li>
              <span className="block text-xs text-white/40">อีเมลหลัก</span>
              <a
                href={`mailto:${displayMainEmail}`}
                className="text-white/85 transition hover:text-[var(--light-blue-soft)]"
              >
                {displayMainEmail}
              </a>
            </li>
            <li>
              <span className="block text-xs text-white/40">แผนกขาย</span>
              <a
                href={`mailto:${displaySalesEmail}`}
                className="text-white/85 transition hover:text-[var(--light-blue-soft)]"
              >
                {displaySalesEmail}
              </a>
            </li>
            <li>
              <span className="block text-xs text-white/40">แผนกสนับสนุน</span>
              <a
                href={`mailto:${displaySupportEmail}`}
                className="text-white/85 transition hover:text-[var(--light-blue-soft)]"
              >
                {displaySupportEmail}
              </a>
            </li>
            <li>
              <span className="block text-xs text-white/40">ที่อยู่</span>
              <span className="text-white/85">ขอนแก่น ประเทศไทย</span>
            </li>
            <li>
              <span className="block text-xs text-white/40">เวลาทำการ</span>
              <span className="text-white/85">จ.–ส. 08:30–17:30 น.</span>
            </li>
          </ul>
          <div className="mt-5">
            <AdminLoginButton variant="dark" />
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-white/45 sm:flex-row sm:px-8">
          <p>© {year} JT Absolute Co., Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="transition hover:text-white/80"
            >
              นโยบายความเป็นส่วนตัว
            </Link>
            <Link href="/quote" className="transition hover:text-white/80">
              ใบเสนอราคา
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
