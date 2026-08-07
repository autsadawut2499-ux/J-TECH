"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SiteLogo } from "@/components/layout/SiteLogo";

const links = [
  { href: "/", label: "หน้าหลัก", match: (path: string) => path === "/" },
  {
    href: "/#services",
    label: "บริการของเรา",
    match: (path: string) => path.startsWith("/services"),
  },
  {
    href: "/gallery",
    label: "แกลเลอรี่ผลงาน",
    match: (path: string) =>
      path.startsWith("/gallery") || path.startsWith("/projects"),
  },
  {
    href: "/blog",
    label: "บทความ",
    match: (path: string) => path.startsWith("/blog"),
  },
  {
    href: "/quote",
    label: "ใบเสนอราคา",
    match: (path: string) => path.startsWith("/quote"),
  },
  {
    href: "/#contact",
    label: "ติดต่อเรา",
    match: (path: string) => path.startsWith("/contact"),
  },
];

export function Header({ logoSrc }: { logoSrc?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // หน้าแรกมี hero เป็น LCP — ไม่ priority โลโก้ซ้อน
  const logoPriority = pathname !== "/";

  return (
    <header className="absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-[rgba(2,10,24,0.78)] via-[rgba(2,10,24,0.35)] to-transparent">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--blue)]"
      >
        ข้ามไปเนื้อหาหลัก
      </a>
      <div className="relative mx-auto flex max-w-6xl items-center justify-center px-5 py-5 sm:px-8">
        {/* Desktop: logo + links centered as one balanced group */}
        <div className="hidden items-center justify-center gap-8 md:flex lg:gap-10">
          <SiteLogo
            variant="header"
            src={logoSrc}
            priority={logoPriority}
          />
          <nav className="flex items-center gap-6 lg:gap-7" aria-label="เมนูหลัก">
            {links.map((link) => {
              const active = link.match(pathname);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`nav-link whitespace-nowrap text-sm font-medium ${
                    active ? "nav-link--active" : ""
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Mobile: logo centered, menu button on the right */}
        <div className="flex w-full items-center justify-center md:hidden">
          <SiteLogo
            variant="header"
            src={logoSrc}
            priority={logoPriority}
          />
          <button
            type="button"
            aria-label="เปิดเมนู"
            aria-expanded={open}
            className="absolute right-5 rounded-md border border-white/35 bg-white/5 px-3 py-2 text-sm text-white sm:right-8"
            onClick={() => setOpen((v) => !v)}
          >
            เมนู
          </button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mb-4 max-w-sm rounded-xl border border-white/15 bg-[#071833]/95 p-4 shadow-lg backdrop-blur md:hidden">
          <div className="flex flex-col items-center gap-3 text-center">
            {links.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-white/90"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
