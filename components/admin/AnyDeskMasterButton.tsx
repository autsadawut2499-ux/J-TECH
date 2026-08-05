import { ANYDESK_OFFICIAL_URL } from "@/lib/anydesk";

/** ปุ่มรีโมทหลัก — เปิดเว็บ AnyDesk ทางการในแท็บใหม่ */
export function AnyDeskMasterButton() {
  return (
    <a
      href={ANYDESK_OFFICIAL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--orange)] px-6 py-3.5 text-base font-bold text-white shadow-md transition hover:opacity-90"
      title="เปิด https://anydesk.com ในแท็บใหม่"
    >
      <span aria-hidden className="text-lg">
        ▶
      </span>
      เปิด AnyDesk (เว็บทางการ)
    </a>
  );
}
