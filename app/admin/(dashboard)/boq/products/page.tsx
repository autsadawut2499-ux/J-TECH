import Link from "next/link";
import { BoqProductManager } from "@/components/admin/BoqProductManager";
import { BOQ_DB_CATEGORIES } from "@/lib/boq-catalog";
import { ensureBoqCatalog } from "@/lib/quote-data";
import { connectDB } from "@/lib/mongodb";
import { QuoteItem } from "@/models/QuoteItem";

export const dynamic = "force-dynamic";

export default async function AdminBoqProductsPage() {
  await ensureBoqCatalog();
  await connectDB();
  const rows = await QuoteItem.find({
    category: { $in: BOQ_DB_CATEGORIES },
  })
    .select(
      "itemKey category name description unitPrice unit minQty maxQty step defaultQty allowQuantity selection active sortOrder",
    )
    .sort({ category: 1, sortOrder: 1 })
    .lean();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            จัดการสินค้า
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[var(--muted)]">
            จัดการสินค้า 6 หมวดหลัก: กล้องและเครื่องบันทึก, สายสัญญาณ,
            ท่อและอุปกรณ์เดินสาย, ระบบไฟและเครือข่าย, ระบบความปลอดภัยอื่น ๆ,
            ค่าแรงและบริการ — รายการที่เปิดใช้งานจะแสดงในเมนูเลือกของเครื่องคำนวณต้นทุนทันที
          </p>
        </div>
        <Link
          href="/admin/boq"
          className="btn-secondary rounded-lg px-4 py-2 text-sm font-semibold"
        >
          ← กลับไปคำนวณต้นทุน
        </Link>
      </div>

      <div className="mt-8">
        <BoqProductManager
          initialItems={rows.map((item) => ({
            _id: String(item._id),
            itemKey: item.itemKey,
            category: item.category,
            name: item.name,
            description: item.description || "",
            unitPrice: item.unitPrice,
            unit: item.unit,
            active: item.active !== false,
            sortOrder: item.sortOrder ?? 0,
            maxQty: item.maxQty ?? 999,
          }))}
        />
      </div>
    </div>
  );
}
