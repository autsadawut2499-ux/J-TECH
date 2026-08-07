import { cache } from "react";
import {
  blogArticleFromDoc,
  fallbackArticles,
  getFallbackArticle,
  type BlogArticle,
} from "@/lib/articles";
import { connectDB } from "@/lib/mongodb";
import { Article } from "@/models/Article";

/** slug เก่าที่ยาวเกิน filesystem limit → slug ใหม่ */
export const BLOG_SLUG_ALIASES: Record<string, string> = {
  "5-สัญญาณเตือนภัย-ว่าถึงเวลาที่อาคารสํานักงานและธุรกิจของคุณต้องอัปเกรดระบบรักษาความปลอดภัย-cctv-access-control":
    "upgrade-office-security-cctv-access-control",
};

export function resolveBlogSlug(slug: string) {
  const normalized = decodeURIComponent(slug).trim();
  return BLOG_SLUG_ALIASES[normalized] || normalized;
}

export const loadPublishedArticles = cache(
  async (): Promise<BlogArticle[]> => {
    try {
      await connectDB();
      const docs = await Article.find({ status: "published" })
        .sort({ publishedAt: -1 })
        .lean();
      if (docs.length > 0) {
        return docs.map((doc) => blogArticleFromDoc(doc));
      }
    } catch {
      // fallback below
    }
    return fallbackArticles;
  },
);

export const loadPublishedArticle = cache(
  async (slug: string): Promise<BlogArticle | null> => {
    const normalized = resolveBlogSlug(slug);
    if (!normalized) return null;

    try {
      await connectDB();
      const doc = await Article.findOne({
        slug: normalized,
        status: "published",
      }).lean();
      if (doc) return blogArticleFromDoc(doc);
    } catch {
      // fallback below
    }
    return getFallbackArticle(normalized);
  },
);
