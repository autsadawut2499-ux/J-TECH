import Link from "next/link";
import { BoqCalculator } from "@/components/admin/BoqCalculator";
import { getQuoteCatalog } from "@/lib/quote-data";

export const dynamic = "force-dynamic";

export default async function AdminBoqPage() {
  const { items } = await getQuoteCatalog();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            คำนวณต้นทุน
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[var(--muted)]">
            เอกสารแยกจากใบเสนอราคา — กรอกรายการแล้วต้องตรวจตัวอย่างก่อนพิมพ์หรือ
            Export PDF (เอกสารภายใน)
          </p>
        </div>
        <Link
          href="/admin/boq/products"
          className="btn-primary rounded-lg px-3 py-2 text-sm font-semibold"
        >
          จัดการสินค้า
        </Link>
      </div>

      <div className="mt-8">
        <BoqCalculator catalog={items} />
      </div>
    </div>
  );
}
