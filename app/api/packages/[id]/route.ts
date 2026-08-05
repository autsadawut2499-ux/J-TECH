import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { normalizeContentBlocks } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { CctvPackage } from "@/models/CctvPackage";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  await connectDB();
  const existing = await CctvPackage.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบแพ็กเกจ" }, { status: 404 });
  }

  existing.name = String(body.name || existing.name);
  if (body.packageKey) {
    existing.packageKey = slugify(String(body.packageKey));
  }
  existing.subtitle = String(body.subtitle ?? existing.subtitle);
  existing.price = String(body.price ?? existing.price);
  existing.unit = String(body.unit ?? existing.unit);
  existing.note = String(body.note ?? existing.note);
  existing.badge = String(body.badge ?? existing.badge);
  existing.featured = Boolean(body.featured);
  existing.active = body.active !== false;
  existing.sortOrder = Number(body.sortOrder ?? existing.sortOrder);
  if (Array.isArray(body.specs)) existing.specs = body.specs;
  if (Array.isArray(body.features)) {
    existing.features = body.features
      .map((f: unknown) => String(f))
      .filter(Boolean);
  }
  if (Array.isArray(body.blocks)) {
    existing.blocks = normalizeContentBlocks(body.blocks);
  }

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
  await CctvPackage.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
