"use client";

import { useEffect, useRef, useState } from "react";
import { phoneTelHref } from "@/lib/site-contact";

type Props = {
  phone?: string;
  lineUrl?: string;
};

export function FloatingContact({ phone = "", lineUrl = "" }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const phoneHref = phoneTelHref(phone);
  const hasPhone = Boolean(phoneHref);
  const hasLine = Boolean(lineUrl);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6"
    >
      {open && (
        <div className="flex w-56 flex-col gap-2 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-3 shadow-[0_16px_40px_rgba(15,23,42,0.18)]">
          <p className="px-1 text-xs font-medium text-[var(--muted)]">
            ช่องทางติดต่อ
          </p>

          {hasPhone ? (
            <a
              href={phoneHref}
              className="flex items-center gap-3 rounded-xl bg-[var(--light-blue)] px-3 py-3 text-sm font-semibold text-[var(--blue)] transition hover:bg-[#d7ebff]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--blue)] text-white">
                ☎
              </span>
              <span className="min-w-0">
                <span className="block">โทรหาเรา</span>
                <span className="block truncate text-xs font-normal text-[var(--muted)]">
                  {phone}
                </span>
              </span>
            </a>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3 text-sm text-slate-400">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-300 text-white">
                ☎
              </span>
              <span>
                <span className="block font-semibold">โทรหาเรา</span>
                <span className="block text-xs">ยังไม่ได้ตั้งค่าเบอร์</span>
              </span>
            </div>
          )}

          {hasLine ? (
            <a
              href={lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-xl bg-[#e8fff0] px-3 py-3 text-sm font-semibold text-[#06c755] transition hover:bg-[#d7ffe6]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#06c755] text-sm font-bold text-white">
                LINE
              </span>
              <span className="min-w-0">
                <span className="block">Line Official</span>
                <span className="block truncate text-xs font-normal text-[var(--muted)]">
                  เปิดแชท
                </span>
              </span>
            </a>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-slate-100 px-3 py-3 text-sm text-slate-400">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-300 text-[10px] font-bold text-white">
                LINE
              </span>
              <span>
                <span className="block font-semibold">Line Official</span>
                <span className="block text-xs">ยังไม่ได้ตั้งค่าลิงก์</span>
              </span>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "ปิดช่องทางติดต่อ" : "เปิดช่องทางติดต่อ"}
        onClick={() => setOpen((value) => !value)}
        className="grid h-14 w-14 place-items-center rounded-full bg-[var(--orange)] text-2xl text-white shadow-[0_10px_28px_rgba(245,124,0,0.45)] transition hover:bg-[var(--orange-bright)]"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}
