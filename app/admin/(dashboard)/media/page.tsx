import { ImageManager } from "@/components/admin/ImageManager";
import { connectDB } from "@/lib/mongodb";
import { ensureSiteAssets, SITE_ASSET_HINTS } from "@/lib/site-assets";
import { SiteAsset } from "@/models/SiteAsset";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await connectDB();
  // seed เฉพาะ slot ที่ยังไม่มี — ไม่ bulkWrite ทั้งชุดทุกครั้ง
  await ensureSiteAssets();
  const assets = await SiteAsset.find()
    .select(
      "key label group url alt category caption tag sortOrder active updatedAt",
    )
    .sort({ group: 1, sortOrder: 1 })
    .lean();

  return (
    <div>
      <h1 className="text-3xl font-bold text-[var(--foreground)]">
        จัดการรูปภาพเว็บไซต์
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-[var(--muted)]">
        อัปโหลดและแทนที่รูปได้ทุกส่วนของเว็บ — ภาพหัวเว็บ โลโก้ บริการ แกลเลอรี่
        โครงการ และไฮไลต์ผลงาน เมื่อบันทึกแล้วจะแสดงบนหน้าเว็บทันทีโดยไม่ต้องแก้โค้ด
      </p>
      <div className="mt-8">
        <ImageManager
          hints={SITE_ASSET_HINTS}
          initialAssets={assets.map((a) => ({
            _id: String(a._id),
            key: a.key,
            label: a.label,
            group: a.group,
            url: a.url,
            alt: a.alt || "",
            category: a.category || "",
            caption: a.caption || "",
            tag: a.tag || "",
            sortOrder: a.sortOrder ?? 0,
            active: a.active !== false,
          }))}
        />
      </div>
    </div>
  );
}
