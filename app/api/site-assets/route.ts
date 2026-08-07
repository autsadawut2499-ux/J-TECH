import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ensureSiteAssets } from "@/lib/site-assets";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { normalizeGalleryCategory } from "@/lib/work-gallery";
import { SiteAsset } from "@/models/SiteAsset";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureSiteAssets();
    const assets = await SiteAsset.find()
      .sort({ group: 1, sortOrder: 1 })
      .limit(500)
      .lean();
    return NextResponse.json(assets);
  } catch {
    return NextResponse.json(
      { error: "โหลดรายการรูปไม่สำเร็จ" },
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
    const caption = String(body.caption || body.label || "ผลงานใหม่").trim();
    const category =
      normalizeGalleryCategory(String(body.category || "cctv")) || "cctv";
    const id = `custom-${Date.now()}`;
    const key = `gallery:${id}`;

    await connectDB();
    const created = await SiteAsset.create({
      key,
      label: `แกลเลอรี่ · ${caption}`,
      group: "gallery",
      url: String(body.url || ""),
      alt: String(body.alt || caption),
      category,
      caption,
      tag: String(body.tag || "Gallery"),
      sortOrder: Number(body.sortOrder || Date.now() % 100000),
      active: true,
    });

    revalidatePublicSite({ scope: "media" });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างรายการไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
