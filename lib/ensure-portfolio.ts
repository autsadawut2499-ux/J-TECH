import { blocksFromProjectLegacy } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { caseStudies } from "@/lib/projects";
import { PROJECT_SLUG_ALIASES } from "@/lib/slug";
import { Project } from "@/models/Project";
import { SiteAsset } from "@/models/SiteAsset";

function removedKey(slug: string) {
  return `portfolio:removed:${slug}`;
}

/** ทำเครื่องหมายว่าแอดมินลบ slug นี้แล้ว — ไม่ให้ seed เติมกลับ */
export async function markPortfolioSlugRemoved(slug: string) {
  if (!slug) return;
  await connectDB();
  await SiteAsset.findOneAndUpdate(
    { key: removedKey(slug) },
    {
      $set: {
        label: `ผลงานที่ลบแล้ว · ${slug}`,
        group: "other",
        url: "",
        alt: "",
        active: false,
        sortOrder: 9999,
      },
      $setOnInsert: {
        key: removedKey(slug),
        category: "",
        caption: "",
        tag: "",
      },
    },
    { upsert: true },
  );
}

/** ล้างเครื่องหมายลบเมื่อสร้างโครงการ slug เดิมใหม่ */
export async function clearPortfolioSlugRemoved(slug: string) {
  if (!slug) return;
  await connectDB();
  await SiteAsset.deleteOne({ key: removedKey(slug) });
}

/**
 * เติมโครงการจาก seed เมื่อยังไม่มี slug นั้นในฐานข้อมูล
 * ไม่ทับข้อมูลที่แอดมินแก้ไขแล้ว และไม่คืนรายการที่ถูกลบ
 * Fast path: ถ้าไม่มี slug เก่าและ seed ครบแล้ว — ออกทันที
 */
async function migrateProjectSlugs() {
  const oldSlugs = Object.keys(PROJECT_SLUG_ALIASES);
  if (!oldSlugs.length) return;

  const hasOld = await Project.exists({ slug: { $in: oldSlugs } });
  if (!hasOld) return;

  for (const [from, to] of Object.entries(PROJECT_SLUG_ALIASES)) {
    const oldDoc = await Project.findOne({ slug: from });
    if (!oldDoc) continue;

    const conflict = await Project.findOne({ slug: to }).select("_id");
    if (conflict) {
      await Project.deleteOne({ _id: oldDoc._id });
    } else {
      oldDoc.slug = to;
      await oldDoc.save();
    }

    const oldCover = await SiteAsset.findOne({ key: `project:${from}:cover` });
    if (oldCover) {
      await SiteAsset.findOneAndUpdate(
        { key: `project:${to}:cover` },
        {
          $set: {
            label: oldCover.label,
            group: "project",
            url: oldCover.url,
            alt: oldCover.alt,
            sortOrder: oldCover.sortOrder,
            active: oldCover.active,
          },
        },
        { upsert: true },
      );
      await SiteAsset.deleteOne({ key: `project:${from}:cover` });
    }
  }
}

export async function ensurePortfolioProjects() {
  await connectDB();
  await migrateProjectSlugs();

  const existingSlugs = new Set(
    (await Project.find().select("slug").lean()).map((row) => row.slug),
  );
  const seedSlugs = caseStudies.map((seed) => seed.slug);
  const missingSeeds = seedSlugs.filter((slug) => !existingSlugs.has(slug));
  if (!missingSeeds.length) return;

  const removed = await SiteAsset.find({
    key: { $regex: /^portfolio:removed:/ },
  })
    .select("key")
    .lean();
  const removedSlugs = new Set(
    removed.map((row) => row.key.replace(/^portfolio:removed:/, "")),
  );

  const missingSet = new Set(missingSeeds);
  const toCreate = caseStudies.filter(
    (seed) => missingSet.has(seed.slug) && !removedSlugs.has(seed.slug),
  );

  for (const seed of toCreate) {
    const index = caseStudies.findIndex((item) => item.slug === seed.slug);
    const blocks = blocksFromProjectLegacy({
      title: seed.title,
      body: seed.body,
      coverUrl: seed.coverUrl,
      gallery: seed.gallery,
    });

    await Project.create({
      title: seed.title,
      slug: seed.slug,
      summary: seed.summary,
      body: seed.body,
      coverUrl: seed.coverUrl,
      stats: seed.stats,
      highlight: seed.highlight,
      blocks,
      images: seed.gallery.map((item, i) => ({
        url: item.src,
        alt: item.alt || item.caption,
        sortOrder: i,
      })),
      sortOrder: index + 1,
    });
  }
}
