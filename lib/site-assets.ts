import { cache } from "react";
import {
  blocksFromProjectLegacy,
  firstBlockImage,
} from "@/lib/content-blocks";
import {
  isPlaceholderMediaUrl,
  isUploadedMediaUrl,
  pickPreferredMediaUrl,
  versionedMediaUrl,
} from "@/lib/media-url";
import { connectDB } from "@/lib/mongodb";
import { caseStudies, type CaseStudy } from "@/lib/projects";
import {
  portfolioGallery,
  resolveGalleryItemCategory,
  type GalleryImage,
} from "@/lib/work-gallery";
import { workShowcaseItems } from "@/lib/work-showcase";
import { SiteAsset, type SiteAssetGroup } from "@/models/SiteAsset";

const PLACEHOLDER = "/images/hero-smart-city-hd.webp";

export type SiteAssetSlot = {
  key: string;
  label: string;
  group: SiteAssetGroup;
  defaultUrl: string;
  alt: string;
  category?: string;
  caption?: string;
  tag?: string;
  /** คำอธิบายว่าใช้ที่ไหนบนเว็บ */
  location: string;
  sortOrder: number;
};

const homeServiceSlots: SiteAssetSlot[] = [
  {
    key: "service:home:it-outsource",
    label: "บริการหน้าแรก · ไอทีเอาท์ซอร์ส",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "IT Outsource & Network",
    location: "หน้าแรก · การ์ดบริการไอทีเอาท์ซอร์ส",
    sortOrder: 20,
  },
  {
    key: "service:home:security",
    label: "บริการหน้าแรก · กล้องวงจรปิด / ควบคุมเข้าออก / ไม้กั้น",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "CCTV Access Control Gate Barrier",
    location: "หน้าแรก · การ์ดบริการความปลอดภัย",
    sortOrder: 21,
  },
  {
    key: "service:home:software",
    label: "บริการหน้าแรก · พัฒนาซอฟต์แวร์",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "Software & Program Development",
    location: "หน้าแรก · การ์ดบริการซอฟต์แวร์",
    sortOrder: 22,
  },
];

const servicePageSlots: SiteAssetSlot[] = [
  {
    key: "service:page:it-outsourcing",
    label: "หน้าบริการ · ไอทีเอาท์ซอร์สซิ่ง",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "IT Outsourcing",
    location: "เมนูบริการ · การ์ดไอทีเอาท์ซอร์สซิ่ง",
    sortOrder: 30,
  },
  {
    key: "service:page:network",
    label: "หน้าบริการ · เครือข่าย / เซิร์ฟเวอร์",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "Network / Server",
    location: "เมนูบริการ · การ์ดเครือข่าย / เซิร์ฟเวอร์",
    sortOrder: 31,
  },
  {
    key: "service:page:cctv",
    label: "หน้าบริการ · กล้องวงจรปิด",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "CCTV",
    location: "เมนูบริการ · การ์ดกล้องวงจรปิด",
    sortOrder: 32,
  },
  {
    key: "service:page:access-control",
    label: "หน้าบริการ · ระบบควบคุมการเข้าออก",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "Access Control",
    location: "เมนูบริการ · การ์ดระบบควบคุมการเข้าออก",
    sortOrder: 33,
  },
  {
    key: "service:page:gate-barrier",
    label: "หน้าบริการ · ไม้กั้นรถยนต์",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "Gate Barrier",
    location: "เมนูบริการ · การ์ดไม้กั้นรถยนต์",
    sortOrder: 34,
  },
  {
    key: "service:page:security-integration",
    label: "หน้าบริการ · เชื่อมต่อระบบความปลอดภัย",
    group: "service",
    defaultUrl: PLACEHOLDER,
    alt: "Security Integration",
    location: "เมนูบริการ · การ์ดเชื่อมต่อระบบความปลอดภัย",
    sortOrder: 35,
  },
];

const showcaseSlots: SiteAssetSlot[] = workShowcaseItems.map((item, index) => ({
  key: `showcase:${item.slug}`,
  label: `ผลงานไฮไลต์ · ${item.title}`,
  group: "other" as const,
  defaultUrl: PLACEHOLDER,
  alt: item.title,
  location: `หน้าแรก · ไฮไลต์ผลงาน · ${item.title}`,
  sortOrder: 40 + index,
}));

const projectSlots: SiteAssetSlot[] = caseStudies.flatMap((project, pIndex) => {
  const cover: SiteAssetSlot = {
    key: `project:${project.slug}:cover`,
    label: `โครงการ · ${project.title} (ภาพปก)`,
    group: "project",
    defaultUrl: project.coverUrl || PLACEHOLDER,
    alt: project.title,
    location: `หน้าแรก/ผลงาน · ภาพปก ${project.title}`,
    sortOrder: 200 + pIndex * 10,
  };
  const gallery = project.gallery.map((image, gIndex) => ({
    key: `project:${project.slug}:gallery:${gIndex}`,
    label: `โครงการ · ${project.title} · รูปที่ ${gIndex + 1}`,
    group: "project" as const,
    defaultUrl: image.src || PLACEHOLDER,
    alt: image.alt,
    caption: image.caption,
    location: `หน้ารายละเอียดโครงการ · ${project.title}`,
    sortOrder: 200 + pIndex * 10 + gIndex + 1,
  }));
  return [cover, ...gallery];
});

/** สล็อตรูปที่จัดการจากแอดมินได้ — เพิ่มรายการที่นี่เพื่อให้ขึ้นใน CMS */
export const DEFAULT_SITE_ASSET_SLOTS: SiteAssetSlot[] = [
  {
    key: "hero",
    label: "ภาพหัวเว็บ (หน้าแรก)",
    group: "banner",
    defaultUrl: "/images/hero-smart-city-hd.webp",
    alt: "JT Absolute smart city skyline",
    location: "หน้าแรก · ส่วนหัวเว็บ พื้นหลังเต็มจอ",
    sortOrder: 1,
  },
  {
    key: "page-banner",
    label: "ภาพแบนเนอร์หน้าภายใน",
    group: "banner",
    defaultUrl: PLACEHOLDER,
    alt: "JT Absolute page banner",
    location: "หน้าบริการ / บทความ / แกลเลอรี่ / ติดต่อ ฯลฯ",
    sortOrder: 2,
  },
  {
    key: "logo",
    label: "โลโก้หลักเว็บไซต์",
    group: "brand",
    defaultUrl: "/images/logo-jta-transparent.png",
    alt: "J-Tech Absolute Security Services",
    location: "Navbar และ Footer ทุกหน้า",
    sortOrder: 10,
  },
  ...homeServiceSlots,
  ...servicePageSlots,
  ...showcaseSlots,
  ...portfolioGallery.map((item, index) => ({
    key: `gallery:${item.id}`,
    label: `แกลเลอรี่ · ${item.caption}`,
    group: "gallery" as const,
    defaultUrl: item.src,
    alt: item.alt,
    category: item.category,
    caption: item.caption,
    tag: item.tag,
    location: `แกลเลอรี่ผลงาน · หมวด ${item.category}`,
    sortOrder: 100 + index,
  })),
  ...projectSlots,
];

export const SITE_ASSET_HINTS: Record<string, string> = Object.fromEntries(
  DEFAULT_SITE_ASSET_SLOTS.map((slot) => [slot.key, slot.location]),
);

export function getDefaultSiteAssetUrl(key: string): string | undefined {
  return DEFAULT_SITE_ASSET_SLOTS.find((slot) => slot.key === key)?.defaultUrl;
}

/** Seed/migrate slots — เรียกจาก Admin เท่านั้น ไม่เรียกบนหน้าเว็บสาธารณะ */
export async function ensureSiteAssets() {
  await connectDB();
  const ops = DEFAULT_SITE_ASSET_SLOTS.map((slot) => {
    const $set: Record<string, unknown> = {
      label: slot.label,
      group: slot.group,
      sortOrder: slot.sortOrder,
    };
    const $setOnInsert: Record<string, unknown> = {
      key: slot.key,
      url: slot.defaultUrl,
      alt: slot.alt,
      caption: slot.caption || "",
      tag: slot.tag || "",
      active: true,
    };

    // Mongo ห้ามมี field เดียวกันทั้งใน $set และ $setOnInsert
    // แกลเลอรี่มาตรฐาน — ซิงก์หมวดจาก seed ทุกครั้งให้ตรงคีย์
    if (slot.group === "gallery" && slot.category) {
      $set.category = slot.category;
    } else {
      $setOnInsert.category = slot.category || "";
    }

    return {
      updateOne: {
        filter: { key: slot.key },
        update: { $set, $setOnInsert },
        upsert: true,
      },
    };
  });
  if (ops.length) {
    await SiteAsset.bulkWrite(ops, { ordered: false });
  }
}

function defaultAssetMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const slot of DEFAULT_SITE_ASSET_SLOTS) {
    map[slot.key] = slot.defaultUrl;
  }
  return map;
}

/** อ่านอย่างเดียว + memo ต่อ request (ไม่ seed) */
export const getSiteAssetMap = cache(
  async (): Promise<Record<string, string>> => {
    try {
      await connectDB();
      // ใช้ $ne:false เพื่อไม่ตัดเอกสารเก่าที่ยังไม่มีฟิลด์ active
      const rows = await SiteAsset.find({ active: { $ne: false } })
        .select("key url updatedAt")
        .lean();
      const map = defaultAssetMap();
      for (const row of rows) {
        const url = row.url?.trim();
        if (!url) continue;
        // อย่าให้ placeholder ใน DB ทับค่าว่าง — แต่ถ้ารูปอัปโหลด/จริง ให้ใช้จาก Mongo เสมอ
        const current = map[row.key];
        map[row.key] = versionedMediaUrl(
          pickPreferredMediaUrl(url, current) || url,
          row.updatedAt,
        );
      }
      return map;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[site-assets] getSiteAssetMap failed", error);
      }
      return defaultAssetMap();
    }
  },
);

export async function getSiteAssetUrl(
  key: string,
  fallback?: string,
): Promise<string> {
  const map = await getSiteAssetMap();
  return map[key] || fallback || "";
}

function mapGalleryRows(
  rows: Array<{
    key: string;
    url?: string;
    updatedAt?: Date;
    category?: string;
    caption?: string;
    label?: string;
    alt?: string;
    tag?: string;
  }>,
): GalleryImage[] {
  return rows
    .filter((row) => Boolean(row.url?.trim()))
    .map((row) => {
      const id = row.key.startsWith("gallery:")
        ? row.key.slice("gallery:".length)
        : row.key;
      const category = resolveGalleryItemCategory(row.key, row.category);
      const caption = (row.caption || row.label || "").trim() || "ผลงาน";
      const categoryHint =
        category === "cctv"
          ? "กล้องวงจรปิด CCTV"
          : category === "gate-barrier"
            ? "ไม้กั้นรถยนต์ Gate Barrier"
            : "Access Control";
      return {
        id,
        src: versionedMediaUrl(row.url!.trim(), row.updatedAt),
        alt:
          row.alt?.trim() ||
          `${caption} — ${categoryHint} | ผลงาน JT Absolute`,
        caption,
        tag: row.tag || "Gallery",
        category,
      };
    });
}

/** แกลเลอรี่ทั้งหมด (หน้า /gallery) — memo ต่อ request */
export const getManagedGalleryImages = cache(
  async (): Promise<GalleryImage[]> => {
    try {
      await connectDB();
      const rows = await SiteAsset.find({
        group: "gallery",
        active: { $ne: false },
        url: { $nin: ["", null] },
      })
        .select("key url updatedAt category caption label alt tag sortOrder")
        .sort({ sortOrder: 1, createdAt: 1 })
        .lean();

      const mapped = mapGalleryRows(rows);
      if (mapped.length === 0) return portfolioGallery;

      // อย่าตัดทั้งหมวดทิ้งเมื่อบางสล็อตยังเป็น placeholder — ตัดทีละรายการพอ
      const hasUploads = mapped.some((image) =>
        isUploadedMediaUrl(image.src),
      );
      if (!hasUploads) return mapped;
      const uploadedOnly = mapped.filter(
        (image) => !isPlaceholderMediaUrl(image.src),
      );
      // ถ้าตัดแล้วหมวดใดหมวดหนึ่งหายหมด ให้คงรายการครบจาก DB (กัน (0) หลอก)
      const categories = new Set(mapped.map((image) => image.category));
      const keptCategories = new Set(uploadedOnly.map((image) => image.category));
      const lostCategory = [...categories].some(
        (category) => !keptCategories.has(category),
      );
      return lostCategory ? mapped : uploadedOnly;
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[site-assets] getManagedGalleryImages failed", error);
      }
      return portfolioGallery;
    }
  },
);

/**
 * แกลเลอรี่หน้าแรก — ครบทุกหมวด แต่จำกัดจำนวนต่อหมวด (ลด payload ไป client)
 */
export async function getHomeGalleryImages(
  perCategory = 6,
): Promise<GalleryImage[]> {
  const { pickBalancedGalleryPreview } = await import("@/lib/work-gallery");
  const all = await getManagedGalleryImages();
  return pickBalancedGalleryPreview(all, perCategory);
}

function applyAssetUrlsToCaseStudy(
  project: CaseStudy,
  map: Record<string, string>,
): CaseStudy {
  // เลือกรูปอัปโหลดจาก SiteAsset/Project ก่อน — อย่าให้ coverUrl แบบ placeholder ทับรูปจริง
  const assetCover = map[`project:${project.slug}:cover`];
  const coverUrl =
    pickPreferredMediaUrl(assetCover, project.coverUrl) || PLACEHOLDER;

  const gallery = project.gallery.map((image, index) => ({
    ...image,
    src:
      pickPreferredMediaUrl(
        map[`project:${project.slug}:gallery:${index}`],
        image.src,
      ) || PLACEHOLDER,
  }));

  let blocks = project.blocks.map((block, index) => {
    if (index === 0) {
      return {
        ...block,
        imageUrl:
          pickPreferredMediaUrl(
            coverUrl,
            assetCover,
            block.imageUrl,
            project.coverUrl,
          ) || coverUrl,
      };
    }
    const galleryUrl =
      map[`project:${project.slug}:gallery:${Math.max(0, index - 1)}`];
    return {
      ...block,
      imageUrl:
        pickPreferredMediaUrl(galleryUrl, block.imageUrl) || block.imageUrl,
    };
  });

  if (!blocks.length) {
    blocks = blocksFromProjectLegacy({
      title: project.title,
      body: project.body,
      coverUrl,
      gallery,
    });
  }

  return {
    ...project,
    coverUrl:
      pickPreferredMediaUrl(
        coverUrl,
        assetCover,
        project.coverUrl,
        firstBlockImage(blocks),
      ) || coverUrl,
    gallery,
    blocks,
  };
}

export type CaseStudyListOptions = {
  /** การ์ดหน้าแรก — ไม่ดึง body/blocks/images */
  mode?: "card" | "full";
  limit?: number;
};

export const getResolvedCaseStudies = cache(
  async (options: CaseStudyListOptions = {}): Promise<CaseStudy[]> => {
    const { mode = "full", limit } = options;
    const map = await getSiteAssetMap();
    const { caseStudyFromProjectDoc } = await import("@/lib/projects");

    try {
      // ต้อง connect สำเร็จก่อน query — อย่าพึ่ง side-effect จาก getSiteAssetMap ที่กลืน error ไว้
      await connectDB();
      const { Project } = await import("@/models/Project");
      let query = Project.find().sort({ sortOrder: 1, createdAt: 1 });

      if (mode === "card") {
        query = query.select(
          "slug title summary stats highlight coverUrl updatedAt sortOrder createdAt",
        );
      }
      if (limit && limit > 0) {
        query = query.limit(limit);
      }

      const rows = await query.lean();

      if (rows.length) {
        if (mode === "card") {
          return rows.map((row) => {
            const assetCover = map[`project:${row.slug}:cover`];
            const cover =
              pickPreferredMediaUrl(assetCover, row.coverUrl) || PLACEHOLDER;
            return {
              slug: row.slug,
              title: row.title,
              summary: row.summary || "",
              stats: row.stats || "",
              highlight: row.highlight || "",
              coverUrl: versionedMediaUrl(cover, row.updatedAt),
              body: "",
              gallery: [],
              blocks: [],
            };
          });
        }

        return rows.map((row) => {
          const study = applyAssetUrlsToCaseStudy(
            caseStudyFromProjectDoc(row),
            map,
          );
          return {
            ...study,
            coverUrl: versionedMediaUrl(study.coverUrl, row.updatedAt),
          };
        });
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("[site-assets] getResolvedCaseStudies failed", error);
      }
      /* fall through to seed data */
    }

    const seeds = caseStudies.map((project) =>
      applyAssetUrlsToCaseStudy(project, map),
    );
    return limit && limit > 0 ? seeds.slice(0, limit) : seeds;
  },
);

export const getResolvedCaseStudy = cache(
  async (slug: string): Promise<CaseStudy | null> => {
    const map = await getSiteAssetMap();
    const { caseStudyFromProjectDoc } = await import("@/lib/projects");

    try {
      await connectDB();
      const { Project } = await import("@/models/Project");
      const row = await Project.findOne({ slug }).lean();
      if (row) {
        const study = applyAssetUrlsToCaseStudy(
          caseStudyFromProjectDoc(row),
          map,
        );
        return {
          ...study,
          coverUrl: versionedMediaUrl(study.coverUrl, row.updatedAt),
        };
      }
    } catch {
      /* fall through to seed data */
    }

    const seed = caseStudies.find((item) => item.slug === slug);
    return seed ? applyAssetUrlsToCaseStudy(seed, map) : null;
  },
);
