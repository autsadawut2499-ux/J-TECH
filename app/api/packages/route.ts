import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { normalizeContentBlocks } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { CctvPackage } from "@/models/CctvPackage";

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
    const packages = await CctvPackage.find(query)
      .sort({ sortOrder: 1 })
      .limit(100)
      .lean();
    return NextResponse.json(packages);
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถโหลดแพ็กเกจได้" },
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
      return NextResponse.json({ error: "ต้องมีชื่อแพ็กเกจ" }, { status: 400 });
    }

    const packageKey = body.packageKey
      ? slugify(String(body.packageKey))
      : slugify(name);

    await connectDB();
    const created = await CctvPackage.create({
      packageKey,
      name,
      subtitle: String(body.subtitle || ""),
      price: String(body.price || "0"),
      unit: String(body.unit || "บาท"),
      note: String(body.note || ""),
      badge: String(body.badge || ""),
      featured: Boolean(body.featured),
      active: body.active !== false,
      sortOrder: Number(body.sortOrder || 0),
      specs: Array.isArray(body.specs) ? body.specs : [],
      features: Array.isArray(body.features)
        ? body.features.map((f: unknown) => String(f)).filter(Boolean)
        : [],
      blocks: normalizeContentBlocks(body.blocks),
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างแพ็กเกจไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
