import { connectDB } from "@/lib/mongodb";
import { SiteAsset } from "@/models/SiteAsset";

/** ซิงก์ภาพปกโครงการจากแอดมินผลงาน → SiteAsset เพื่อให้หน้าเว็บ/มีเดียตรงกัน */
export async function syncSiteAssetCoverFromProject(input: {
  slug: string;
  title: string;
  coverUrl: string;
  sortOrder?: number;
}) {
  if (!input.slug || !input.coverUrl) return;

  await connectDB();
  await SiteAsset.findOneAndUpdate(
    { key: `project:${input.slug}:cover` },
    {
      $set: {
        label: `โครงการ · ${input.title} (ภาพปก)`,
        group: "project",
        url: input.coverUrl,
        alt: input.title,
        sortOrder: 50 + (input.sortOrder ?? 0),
        active: true,
      },
      $setOnInsert: {
        key: `project:${input.slug}:cover`,
        category: "",
        caption: "",
        tag: "",
      },
    },
    { upsert: true },
  );
}
