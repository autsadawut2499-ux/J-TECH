import { InvoiceForm } from "@/components/admin/InvoiceForm";

export default function NewInvoicePage() {
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">ออกบิล / ใบเสร็จ / ใบส่งของ</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        เลือกรูปแบบเอกสาร กรอกรายการ แล้วระบบคำนวณยอดให้ทันที
      </p>
      <InvoiceForm />
    </div>
  );
}
