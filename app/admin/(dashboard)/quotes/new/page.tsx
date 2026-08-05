import Link from "next/link";
import { AdminQuoteForm } from "@/components/admin/AdminQuoteForm";
import { getQuoteCatalog } from "@/lib/quote-data";

export const dynamic = "force-dynamic";

export default async function NewAdminQuotePage() {
  const { settings } = await getQuoteCatalog();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-sm font-medium text-[var(--orange)]">
            Quotation Generator
          </p>
          <h1 className="mt-1 text-3xl font-bold text-[var(--foreground)]">
            สร้างใบเสนอราคา
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            แบบฟอร์มตามใบเสนอราคาจริงของบริษัท — กรอกข้อมูลแล้วต้องตรวจตัวอย่างก่อนพิมพ์
            Export PDF หรือบันทึก
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/quote-settings"
            className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ตั้งค่าบริษัท
          </Link>
          <Link
            href="/admin/quotes"
            className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            ← รายการใบเสนอราคา
          </Link>
        </div>
      </div>

      <AdminQuoteForm settings={settings} />
    </div>
  );
}
