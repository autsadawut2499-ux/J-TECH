import Link from "next/link";
import { InvoiceStatusSelect } from "@/components/admin/InvoiceStatusSelect";
import {
  INVOICE_TYPE_LABELS,
} from "@/lib/admin-docs";
import { formatThb } from "@/lib/quote-calc";
import { connectDB } from "@/lib/mongodb";
import { Invoice } from "@/models/Invoice";

export const dynamic = "force-dynamic";

export default async function AdminInvoicesPage() {
  await connectDB();
  const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(100).lean();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">บิล / ใบเสร็จ / ใบส่งของ</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            สร้างและจัดการเอกสารรับเงินหรือส่งของ
          </p>
        </div>
        <Link
          href="/admin/invoices/new"
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
        >
          + ออกเอกสาร
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {invoices.length === 0 && (
          <p className="text-[var(--muted)]">ยังไม่มีเอกสาร</p>
        )}
        {invoices.map((inv) => (
          <div
            key={String(inv._id)}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm"
          >
            <div>
              <p className="font-medium">
                {inv.docNumber} · {inv.customerName}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {INVOICE_TYPE_LABELS[inv.docType] || inv.docType} ·{" "}
                {formatThb(inv.grandTotal)} บาท
                {inv.relatedQuoteNumber
                  ? ` · อ้างอิง ${inv.relatedQuoteNumber}`
                  : ""}{" "}
                · {new Date(inv.issueDate || inv.createdAt).toLocaleDateString("th-TH")}
              </p>
            </div>
            <InvoiceStatusSelect id={String(inv._id)} status={inv.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
