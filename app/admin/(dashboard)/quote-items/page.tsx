import Link from "next/link";
import { DeleteQuoteItemButton } from "@/components/admin/DeleteQuoteItemButton";
import { CATEGORY_LABELS, formatThb } from "@/lib/quote-calc";
import { connectDB } from "@/lib/mongodb";
import { QuoteItem } from "@/models/QuoteItem";

export const dynamic = "force-dynamic";

export default async function AdminQuoteItemsPage() {
  await connectDB();
  const items = await QuoteItem.find()
    .select(
      "itemKey category name unitPrice unit selection active sortOrder",
    )
    .sort({ sortOrder: 1 })
    .lean();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            รายการใบเสนอราคา
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            จัดการราคาแพ็กเกจ กล้อง ไม้กั้น และบริการเสริมในเครื่องคำนวณ
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/quote-settings"
            className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium"
          >
            ตั้งค่าภาษี / บริษัท
          </Link>
          <Link
            href="/admin/quote-items/new"
            className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
          >
            + เพิ่มรายการ
          </Link>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {items.length === 0 && (
          <p className="text-[var(--muted)]">
            ยังไม่มีรายการ — รัน{" "}
            <code className="rounded bg-[var(--panel-soft)] px-1.5 py-0.5 text-xs">
              npm run seed
            </code>
          </p>
        )}
        {items.map((item) => (
          <div
            key={String(item._id)}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm"
          >
            <div>
              <p className="font-medium">
                {item.name}
                {!item.active ? (
                  <span className="ml-2 text-xs text-[var(--muted)]">(ซ่อน)</span>
                ) : null}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {CATEGORY_LABELS[item.category] || item.category} ·{" "}
                {formatThb(item.unitPrice)} บาท/{item.unit} · {item.itemKey} ·{" "}
                {item.selection === "single"
                  ? "เลือกได้รายการเดียว"
                  : item.selection === "multi"
                    ? "ติ๊กเลือกได้หลายรายการ"
                    : "ใส่จำนวนได้"}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/admin/quote-items/${item._id}`}
                className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--blue)]"
              >
                แก้ไข
              </Link>
              <DeleteQuoteItemButton id={String(item._id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
