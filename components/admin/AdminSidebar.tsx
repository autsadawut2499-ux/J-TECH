"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  match?: (path: string) => boolean;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const iconClass = "h-4 w-4 shrink-0";

function IconHome() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-10.5z" />
    </svg>
  );
}
function IconArticle() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 4h9l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
      <path d="M14 4v4h4M8 12h8M8 16h6" />
    </svg>
  );
}
function IconPortfolio() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
    </svg>
  );
}
function IconPackage() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 8 12 3 3 8l9 5 9-5z" />
      <path d="M3 8v8l9 5 9-5V8M12 13v8" />
    </svg>
  );
}
function IconImage() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m21 16-5-5-7 7" />
    </svg>
  );
}
function IconPrice() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v18M17 8a3 3 0 0 0-3-3H9.5a3 3 0 0 0 0 6H14a3 3 0 0 1 0 6H7" />
    </svg>
  );
}
function IconSettings() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </svg>
  );
}
function IconCalc() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0" />
    </svg>
  );
}
function IconProducts() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16v12H4zM8 7V5h8v2" />
      <path d="M8 12h8M8 16h5" />
    </svg>
  );
}
function IconUsers() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="8" r="3" />
      <path d="M3 19a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M21 19a5 5 0 0 0-4-4.9" />
    </svg>
  );
}
function IconInbox() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 6h16v12H4z" />
      <path d="M4 13h4l2 2h4l2-2h4" />
    </svg>
  );
}
function IconRemote() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="6" width="16" height="11" rx="2" />
      <path d="M8 21h8M12 17v4M9 11h.01M12 11h.01M15 11h.01" />
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}
function IconQuote() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 8h8a4 4 0 0 1 4 4v1H12v3a3 3 0 0 1-3 3H6v-4h5v-1H6V8zM14 8h4v3h-2v1h2v4h-3a3 3 0 0 1-1-.2" />
    </svg>
  );
}
function IconInvoice() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 3h8l4 4v14H7V3z" />
      <path d="M15 3v4h4M10 12h6M10 16h4" />
    </svg>
  );
}
function IconExternal() {
  return (
    <svg className={iconClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 5h5v5M19 5 10 14M11 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" />
    </svg>
  );
}
function IconMenu() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

const navGroups: NavGroup[] = [
  {
    title: "ภาพรวม",
    items: [
      {
        href: "/admin",
        label: "แดชบอร์ด",
        icon: <IconHome />,
        match: (path) => path === "/admin",
      },
    ],
  },
  {
    title: "จัดการเนื้อหา",
    items: [
      { href: "/admin/articles", label: "บทความ", icon: <IconArticle /> },
      {
        href: "/admin/projects",
        label: "ผลงานและความสำเร็จ",
        icon: <IconPortfolio />,
      },
      { href: "/admin/packages", label: "แพ็กเกจ", icon: <IconPackage /> },
      { href: "/admin/media", label: "จัดการรูปภาพ", icon: <IconImage /> },
      { href: "/admin/quote-items", label: "รายการราคา", icon: <IconPrice /> },
      {
        href: "/admin/quote-settings#floating-contact",
        label: "ตั้งค่า / ปุ่มติดต่อ",
        icon: <IconSettings />,
        match: (path) => path.startsWith("/admin/quote-settings"),
      },
    ],
  },
  {
    title: "งานขายและปฏิบัติ",
    items: [
      {
        href: "/admin/boq",
        label: "คำนวณต้นทุน",
        icon: <IconCalc />,
        match: (path) => path === "/admin/boq",
      },
      {
        href: "/admin/boq/products",
        label: "จัดการสินค้า",
        icon: <IconProducts />,
      },
      { href: "/admin/customers", label: "ลูกค้า", icon: <IconUsers /> },
      {
        href: "/admin/leads",
        label: "ลูกค้าสนใจจากเว็บ",
        icon: <IconInbox />,
        match: (path) => path.startsWith("/admin/leads"),
      },
      {
        href: "/admin/remote-support",
        label: "รีโมท / AnyDesk",
        icon: <IconRemote />,
      },
      {
        href: "/admin/appointments",
        label: "นัดหมาย",
        icon: <IconCalendar />,
      },
      {
        href: "/admin/quotes",
        label: "ใบเสนอราคา",
        icon: <IconQuote />,
        match: (path) =>
          path.startsWith("/admin/quotes") &&
          !path.startsWith("/admin/quote-"),
      },
      { href: "/admin/invoices", label: "บิล/ใบเสร็จ", icon: <IconInvoice /> },
    ],
  },
];

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

type Props = {
  signOutAction: () => Promise<void>;
};

export function AdminSidebar({ signOutAction }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function renderNav(onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <Link
            href="/admin"
            prefetch={false}
            className="block"
            onClick={onNavigate}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8eb7ff]">
              JT Absolute
            </p>
            <p className="mt-1 text-base font-bold leading-snug text-white">
              แดชบอร์ดแอดมิน
            </p>
          </Link>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#8aa0c4]">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        onClick={onNavigate}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          active
                            ? "bg-[var(--orange)] text-white shadow-sm shadow-orange-900/20"
                            : "text-[#d7e3f7] hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span
                          className={
                            active
                              ? "text-white"
                              : "text-[#9db6dc] group-hover:text-white"
                          }
                        >
                          {item.icon}
                        </span>
                        <span className="leading-snug">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-[var(--blue)] transition hover:bg-[#eef4ff]"
          >
            <IconExternal />
            ดูเว็บไซต์
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center rounded-xl border border-white/15 px-3 py-2.5 text-sm font-medium text-[#c7d5ec] transition hover:bg-white/10 hover:text-white"
            >
              ออกจากระบบ
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--line)] bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-medium text-[var(--foreground)]"
          aria-label="เปิดเมนู"
        >
          <IconMenu />
          เมนู
        </button>
        <Link href="/admin" className="text-sm font-semibold text-[var(--blue)]">
          JT Absolute Admin
        </Link>
        <Link
          href="/"
          target="_blank"
          className="rounded-lg bg-[var(--orange)] px-3 py-2 text-xs font-semibold text-white"
        >
          ดูเว็บ
        </Link>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/45"
            aria-label="ปิดเมนู"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col bg-[#0b2144] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-white/80 hover:bg-white/10"
              aria-label="ปิด"
            >
              <IconClose />
            </button>
            {renderNav(() => setOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col bg-[#0b2144] lg:flex">
        {renderNav()}
      </aside>
    </>
  );
}
