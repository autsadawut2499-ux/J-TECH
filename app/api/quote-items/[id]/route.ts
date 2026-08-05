import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { QUOTE_CATEGORIES, QuoteItem } from "@/models/QuoteItem";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  await connectDB();
  const existing = await QuoteItem.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
  }

  if (body.name) existing.name = String(body.name);
  if (body.itemKey) existing.itemKey = slugify(String(body.itemKey));
  if (
    body.category &&
    QUOTE_CATEGORIES.includes(body.category as (typeof QUOTE_CATEGORIES)[number])
  ) {
    existing.category = body.category;
  }
  existing.description = String(body.description ?? existing.description);
  existing.unitPrice = Number(body.unitPrice ?? existing.unitPrice);
  existing.unit = String(body.unit ?? existing.unit);
  existing.minQty = Number(body.minQty ?? existing.minQty);
  existing.maxQty = Number(body.maxQty ?? existing.maxQty);
  existing.step = Number(body.step ?? existing.step);
  existing.defaultQty = Number(body.defaultQty ?? existing.defaultQty);
  existing.allowQuantity = body.allowQuantity !== false;
  if (body.selection) existing.selection = body.selection;
  existing.active = body.active !== false;
  existing.sortOrder = Number(body.sortOrder ?? existing.sortOrder);

  await existing.save();
  return NextResponse.json(existing);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  await QuoteItem.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
