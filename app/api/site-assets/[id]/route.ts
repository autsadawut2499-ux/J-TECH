import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteUploadedFile } from "@/lib/image";
import { isUploadedMediaUrl } from "@/lib/media-url";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { getDefaultSiteAssetUrl } from "@/lib/site-assets";
import { syncProjectMediaFromSiteAsset } from "@/lib/sync-project-media";
import { normalizeGalleryCategory } from "@/lib/work-gallery";
import { SITE_ASSET_GROUPS, SiteAsset } from "@/models/SiteAsset";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "ข้อมูลที่ส่งมาไม่ถูกต้อง" },
        { status: 400 },
      );
    }

    await connectDB();
    const asset = await SiteAsset.findById(id);
    if (!asset) {
      return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
    }

    const prevUrl = asset.url;
    const $set: Record<string, unknown> = {};

    if (body.reset === true) {
      const fallback = getDefaultSiteAssetUrl(asset.key);
      if (!fallback) {
        return NextResponse.json(
          { error: "ไม่พบรูปต้นฉบับของสล็อตนี้" },
          { status: 400 },
        );
      }
      $set.url = fallback;
    } else if (typeof body.url === "string" && body.url) {
      $set.url = body.url;
    }

    if (typeof body.alt === "string") $set.alt = body.alt;
    if (typeof body.label === "string") $set.label = body.label;
    if (typeof body.caption === "string") $set.caption = body.caption;
    if (typeof body.tag === "string") $set.tag = body.tag;
    if (typeof body.category === "string") {
      $set.category =
        normalizeGalleryCategory(body.category) ||
        String(body.category).trim() ||
        asset.category;
    }
    if (typeof body.sortOrder === "number") $set.sortOrder = body.sortOrder;
    if (typeof body.active === "boolean") $set.active = body.active;
    if (
      typeof body.group === "string" &&
      (SITE_ASSET_GROUPS as readonly string[]).includes(body.group)
    ) {
      $set.group = body.group;
    } else if (
      asset.group &&
      !(SITE_ASSET_GROUPS as readonly string[]).includes(String(asset.group))
    ) {
      $set.group = "other";
    }

    // อัปเดตเฉพาะฟิลด์ที่เปลี่ยน — หลีกเลี่ยง validate ทั้งเอกสารจาก schema ค้างตอน hot-reload
    const updated = await SiteAsset.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: false },
    );

    if (!updated) {
      return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
    }

    if (prevUrl && prevUrl !== updated.url && isUploadedMediaUrl(prevUrl)) {
      await deleteUploadedFile(prevUrl);
    }

    if (
      typeof $set.url === "string" &&
      $set.url &&
      updated.key.startsWith("project:")
    ) {
      try {
        await syncProjectMediaFromSiteAsset(updated.key, String($set.url));
      } catch (err) {
        console.error("[site-assets] sync project media failed", err);
      }
    }

    try {
      revalidatePublicSite({ scope: "media" });
    } catch (err) {
      console.error("[site-assets] revalidate failed", err);
    }

    return NextResponse.json({
      _id: String(updated._id),
      key: updated.key,
      label: updated.label,
      group: updated.group,
      url: updated.url,
      alt: updated.alt,
      category: updated.category,
      caption: updated.caption,
      tag: updated.tag,
      sortOrder: updated.sortOrder,
      active: updated.active,
      ok: true,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "บันทึกไม่สำเร็จ";
    console.error("[site-assets PUT]", error);
    return NextResponse.json({ error: message, ok: false }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Props) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const asset = await SiteAsset.findById(id);
    if (!asset) {
      return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
    }

    if (!asset.key.startsWith("gallery:custom-")) {
      return NextResponse.json(
        { error: "สล็อตรูปหลักไม่สามารถลบได้ — เปลี่ยนรูปหรือรีเซ็ตแทนได้" },
        { status: 400 },
      );
    }

    if (isUploadedMediaUrl(asset.url)) {
      await deleteUploadedFile(asset.url);
    }
    await asset.deleteOne();
    try {
      revalidatePublicSite({ scope: "media" });
    } catch (err) {
      console.error("[site-assets] revalidate failed", err);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "ลบไม่สำเร็จ";
    console.error("[site-assets DELETE]", error);
    return NextResponse.json({ error: message, ok: false }, { status: 500 });
  }
}
