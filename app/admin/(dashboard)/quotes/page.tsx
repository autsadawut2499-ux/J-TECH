import Link from "next/link";
import { DeleteQuotationButton } from "@/components/admin/DeleteQuotationButton";
import { QuoteStatusSelect } from "@/components/admin/QuoteStatusSelect";
import { formatThb } from "@/lib/quote-calc";
import { connectDB } from "@/lib/mongodb";
import { Quotation } from "@/models/Quotation";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  await connectDB();
  const quotes = await Quotation.find().sort({ createdAt: -1 }).limit(100).lean();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">ระบบใบเสนอราคา</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            สร้าง คำนวณ พิมพ์ และจัดการใบเสนอราคาสำหรับงาน CCTV
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/boq"
            className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-semibold text-[var(--muted)]"
          >
            คำนวณต้นทุน
          </Link>
          <Link
            href="/admin/quotes/new"
            className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
          >
            + สร้างใบเสนอราคา
          </Link>
        </div>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--line)] bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[var(--panel-soft)] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-semibold">เลขที่ / ลูกค้า</th>
              <th className="px-4 py-3 font-semibold">ยอดสุทธิ</th>
              <th className="px-4 py-3 font-semibold">แหล่งที่มา</th>
              <th className="px-4 py-3 font-semibold">สถานะ</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {quotes.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-[var(--muted)]"
                >
                  ยังไม่มีใบเสนอราคา —{" "}
                  <Link
                    href="/admin/quotes/new"
                    className="font-medium text-[var(--blue)] underline"
                  >
                    สร้างใบแรก
                  </Link>
                </td>
              </tr>
            ) : (
              quotes.map((q) => (
                <tr key={String(q._id)} className="border-t border-[var(--line)]">
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {q.quoteNumber} · {q.customer?.name}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {q.customer?.phone || "-"}
                      {q.customer?.company ? ` · ${q.customer.company}` : ""} ·{" "}
                      {new Date(
                        (q as { quoteDate?: Date }).quoteDate || q.createdAt,
                      ).toLocaleDateString("th-TH")}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--blue)]">
                    {formatThb(q.grandTotal)} บาท
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {q.source === "admin-boq"
                      ? "จากคำนวณต้นทุน"
                      : q.source === "admin"
                        ? "สร้างจากแอดมิน"
                        : "จากเว็บไซต์"}
                  </td>
                  <td className="px-4 py-3">
                    <QuoteStatusSelect id={String(q._id)} status={q.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/quotes/${q._id}`}
                        className="rounded-md border border-[var(--line)] px-3 py-1.5 text-xs font-medium text-[var(--blue)]"
                      >
                        ดู / พิมพ์
                      </Link>
                      <DeleteQuotationButton
                        id={String(q._id)}
                        quoteNumber={q.quoteNumber}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
