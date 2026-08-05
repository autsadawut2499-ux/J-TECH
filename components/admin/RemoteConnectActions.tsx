"use client";

import { useState } from "react";
import {
  ANYDESK_OFFICIAL_URL,
  formatAnydeskId,
  normalizeAnydeskId,
} from "@/lib/anydesk";

type Props = {
  anydeskId: string;
  /** แสดงแบบใหญ่สำหรับคอลัมน์เชื่อมต่อ */
  prominent?: boolean;
};

/**
 * ปุ่มคัดลอก AnyDesk ID + เปิดเว็บ AnyDesk ทางการในแท็บใหม่
 */
export function RemoteConnectActions({ anydeskId, prominent = false }: Props) {
  const [copied, setCopied] = useState(false);
  const id = normalizeAnydeskId(anydeskId);
  const displayId = formatAnydeskId(id);

  async function copyId() {
    if (!id) return;
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const input = document.createElement("input");
      input.value = id;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  if (!id) {
    return (
      <span className="text-xs text-[var(--muted)]">ยังไม่มี AnyDesk ID</span>
    );
  }

  if (prominent) {
    return (
      <div className="flex min-w-[200px] flex-col gap-2">
        <p className="font-mono text-lg font-bold tracking-wide text-[var(--foreground)]">
          {displayId}
        </p>
        <p className="truncate text-[10px] text-[var(--muted)]">
          เปิดพอร์ทัล: {ANYDESK_OFFICIAL_URL}
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={ANYDESK_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-[var(--orange)] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
            title="เปิด AnyDesk ทางการในแท็บใหม่"
          >
            เชื่อมต่อ AnyDesk
          </a>
          <button
            type="button"
            onClick={() => void copyId()}
            className="inline-flex items-center justify-center rounded-lg border-2 border-[var(--blue)] px-4 py-2.5 text-sm font-bold text-[var(--blue)] transition hover:bg-[var(--light-blue)]"
          >
            {copied ? "คัดลอกแล้ว ✓" : "Copy ID"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={ANYDESK_OFFICIAL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-md bg-[var(--orange)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
        title="เปิด AnyDesk ทางการในแท็บใหม่"
      >
        เปิด AnyDesk
      </a>
      <button
        type="button"
        onClick={() => void copyId()}
        className="rounded-md border border-[var(--line)] px-3 py-1.5 text-xs font-medium text-[var(--blue)]"
      >
        {copied ? "คัดลอกแล้ว" : "Copy ID"}
      </button>
    </div>
  );
}
