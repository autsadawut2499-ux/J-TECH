import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { QUOTE_CATEGORIES, QuoteItem } from "@/models/QuoteItem";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";

  if (all) {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    await connectDB();
    const query = all ? {} : { active: true };
    const items = await QuoteItem.find(query)
      .sort({ sortOrder: 1 })
      .limit(500)
      .lean();
    return NextResponse.json(items);
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถโหลดรายการได้" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "ต้องมีชื่อรายการ" }, { status: 400 });
    }

    const category = String(body.category || "addon");
    if (!QUOTE_CATEGORIES.includes(category as (typeof QUOTE_CATEGORIES)[number])) {
      return NextResponse.json({ error: "หมวดหมู่ไม่ถูกต้อง" }, { status: 400 });
    }

    const itemKey = body.itemKey
      ? slugify(String(body.itemKey))
      : slugify(name);

    await connectDB();
    const created = await QuoteItem.create({
      itemKey,
      category,
      name,
      description: String(body.description || ""),
      unitPrice: Number(body.unitPrice || 0),
      unit: String(body.unit || "รายการ"),
      minQty: Number(body.minQty ?? 0),
      maxQty: Number(body.maxQty ?? 999),
      step: Number(body.step ?? 1),
      defaultQty: Number(body.defaultQty ?? 0),
      allowQuantity: body.allowQuantity !== false,
      selection: body.selection || "multi",
      active: body.active !== false,
      sortOrder: Number(body.sortOrder || 0),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างรายการไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
