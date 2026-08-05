"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { INVOICE_TYPE_LABELS } from "@/lib/admin-docs";
import {
  DocumentLineEditor,
  type EditableLine,
} from "@/components/admin/DocumentLineEditor";

export function InvoiceForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [vatPercent, setVatPercent] = useState(7);
  const [lines, setLines] = useState<EditableLine[]>([
    { name: "", unit: "รายการ", quantity: 1, unitPrice: 0 },
  ]);

  const field =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docType: form.get("docType"),
          customerName: form.get("customerName"),
          company: form.get("company"),
          phone: form.get("phone"),
          email: form.get("email"),
          address: form.get("address"),
          notes: form.get("notes"),
          relatedQuoteNumber: form.get("relatedQuoteNumber"),
          issueDate: form.get("issueDate") || undefined,
          vatPercent,
          lines,
          status: "issued",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างไม่สำเร็จ");
      router.push("/admin/invoices");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ประเภทเอกสาร *</span>
          <select name="docType" defaultValue="invoice" className={field}>
            {Object.entries(INVOICE_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">วันที่ออกเอกสาร</span>
          <input
            name="issueDate"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className={field}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อลูกค้า *</span>
          <input name="customerName" required className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">บริษัท / โครงการ</span>
          <input name="company" className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">เบอร์โทร</span>
          <input name="phone" className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">อีเมล</span>
          <input name="email" type="email" className={field} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">ที่อยู่</span>
          <input name="address" className={field} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">
            อ้างอิงเลขที่ใบเสนอราคา (ถ้ามี)
          </span>
          <input name="relatedQuoteNumber" className={field} placeholder="JTQ-..." />
        </label>
      </div>

      <DocumentLineEditor
        lines={lines}
        vatPercent={vatPercent}
        onChange={setLines}
        onVatChange={setVatPercent}
      />

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">หมายเหตุ</span>
        <textarea name="notes" rows={2} className={field} />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold disabled:opacity-60"
      >
        {loading ? "กำลังสร้าง..." : "ออกเอกสาร"}
      </button>
    </form>
  );
}
