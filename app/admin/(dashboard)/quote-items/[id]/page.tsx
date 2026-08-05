import { notFound } from "next/navigation";
import { QuoteItemEditor } from "@/components/admin/QuoteItemEditor";
import { connectDB } from "@/lib/mongodb";
import { QuoteItem } from "@/models/QuoteItem";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditQuoteItemPage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const item = await QuoteItem.findById(id).lean();
  if (!item) notFound();

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">แก้ไขรายการ</h1>
      <QuoteItemEditor
        id={String(item._id)}
        initial={{
          itemKey: item.itemKey,
          category: item.category,
          name: item.name,
          description: item.description || "",
          unitPrice: item.unitPrice,
          unit: item.unit,
          minQty: item.minQty,
          maxQty: item.maxQty,
          step: item.step,
          defaultQty: item.defaultQty,
          allowQuantity: item.allowQuantity,
          selection: item.selection,
          active: item.active !== false,
          sortOrder: item.sortOrder ?? 0,
        }}
      />
    </div>
  );
}
