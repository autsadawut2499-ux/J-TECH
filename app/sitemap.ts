import type { MetadataRoute } from "next";
import { fallbackArticles } from "@/lib/articles";
import { connectDB } from "@/lib/mongodb";
import { caseStudies } from "@/lib/projects";
import { getSiteUrl } from "@/lib/seo";
import { GALLERY_CATEGORY_PATHS } from "@/lib/work-gallery";
import { Article } from "@/models/Article";
import { Project } from "@/models/Project";

/**
 * Sitemap สำหรับหน้าสาธารณะ — เข้าถึงได้ที่ /sitemap.xml
 *
 * โครงสร้าง:
 * 1) STATIC_ROUTES  — หน้าตายตัว (Services, Contact, …)
 * 2) Gallery cats   — จาก GALLERY_CATEGORY_PATHS (เพิ่มหมวดใน lib/work-gallery.ts)
 * 3) Dynamic Blog   — ดึงจาก MongoDB Article (status=published) อัตโนมัติ
 * 4) Dynamic Projects — ดึงจาก MongoDB Project อัตโนมัติ
 *
 * วิธีอัปเดตอัตโนมัติในอนาคต:
 * - เพิ่มหน้า static ใหม่ → ใส่รายการใน STATIC_ROUTES ด้านล่าง
 * - เพิ่มหมวดแกลเลอรี่ → แก้ GALLERY_CATEGORY_PATHS
 * - เพิ่ม/แก้บทความในแอดมิน → ขึ้น sitemap เองหลัง revalidate (ไม่ต้องแก้ไฟล์นี้)
 * - เพิ่ม/แก้ผลงานในแอดมิน → ขึ้น sitemap เองเช่นกัน
 *
 * หมายเหตุ: ไม่ใส่ /admin, /api, /showcase (redirect ไป gallery)
 */

type StaticRoute = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
};

/** หน้า Static — เพิ่ม path ใหม่ที่นี่เมื่อสร้าง page.tsx ใหม่ */
const STATIC_ROUTES: StaticRoute[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  { path: "/gallery", changeFrequency: "weekly", priority: 0.85 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.85 },
  { path: "/quote", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
];

function absolute(siteUrl: string, path: string) {
  if (path === "/") return siteUrl;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

function entry(
  siteUrl: string,
  path: string,
  options: {
    lastModified?: Date;
    changeFrequency: NonNullable<
      MetadataRoute.Sitemap[number]["changeFrequency"]
    >;
    priority: number;
  },
): MetadataRoute.Sitemap[number] {
  return {
    url: absolute(siteUrl, path),
    lastModified: options.lastModified || new Date(),
    changeFrequency: options.changeFrequency,
    priority: options.priority,
  };
}

async function getDynamicEntries(siteUrl: string): Promise<{
  articles: MetadataRoute.Sitemap;
  projects: MetadataRoute.Sitemap;
}> {
  const now = new Date();

  // fallback เมื่อ Mongo ล้มเหลว — ใช้ seed ในโค้ด
  let articles: MetadataRoute.Sitemap = fallbackArticles.map((article) =>
    entry(siteUrl, `/blog/${article.slug}`, {
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  let projects: MetadataRoute.Sitemap = caseStudies.map((project) =>
    entry(siteUrl, `/projects/${project.slug}`, {
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    }),
  );

  try {
    await connectDB();

    const [articleDocs, projectDocs] = await Promise.all([
      Article.find({ status: "published" })
        .select("slug publishedAt updatedAt")
        .sort({ publishedAt: -1 })
        .lean(),
      Project.find()
        .select("slug updatedAt createdAt")
        .sort({ sortOrder: 1, createdAt: 1 })
        .lean(),
    ]);

    // บทความใหม่จากแอดมินจะถูกดึงที่นี่โดยอัตโนมัติ
    if (articleDocs.length > 0) {
      articles = articleDocs
        .filter((doc) => Boolean(doc.slug))
        .map((doc) =>
          entry(siteUrl, `/blog/${doc.slug}`, {
            lastModified: doc.updatedAt || doc.publishedAt || now,
            changeFrequency: "monthly",
            priority: 0.7,
          }),
        );
    }

    // ผลงานใหม่จากแอดมินจะถูกดึงที่นี่โดยอัตโนมัติ
    if (projectDocs.length > 0) {
      projects = projectDocs
        .filter((doc) => Boolean(doc.slug))
        .map((doc) =>
          entry(siteUrl, `/projects/${doc.slug}`, {
            lastModified: doc.updatedAt || doc.createdAt || now,
            changeFrequency: "monthly",
            priority: 0.75,
          }),
        );
    }
  } catch {
    // ใช้ fallback ด้านบน — build/deploy ยังได้ sitemap
  }

  return { articles, projects };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) =>
    entry(siteUrl, route.path, {
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }),
  );

  // หมวดแกลเลอรี่ — อัปเดตอัตโนมัติเมื่อเพิ่มค่าใน GALLERY_CATEGORY_PATHS
  const galleryEntries: MetadataRoute.Sitemap = GALLERY_CATEGORY_PATHS.map(
    (category) =>
      entry(siteUrl, `/gallery/${category}`, {
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      }),
  );

  const { articles, projects } = await getDynamicEntries(siteUrl);

  return [...staticEntries, ...galleryEntries, ...projects, ...articles];
}
