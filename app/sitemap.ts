import type { MetadataRoute } from "next";
import { fallbackArticles } from "@/lib/articles";
import { connectDB } from "@/lib/mongodb";
import { getSiteUrl } from "@/lib/seo";
import { GALLERY_CATEGORY_PATHS } from "@/lib/work-gallery";
import { Article } from "@/models/Article";
import { Project } from "@/models/Project";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/services`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/gallery`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...GALLERY_CATEGORY_PATHS.map((category) => ({
      url: `${siteUrl}/gallery/${category}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/quote`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  let articleEntries: MetadataRoute.Sitemap = fallbackArticles.map(
    (article) => ({
      url: `${siteUrl}/blog/${article.slug}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }),
  );

  let projectEntries: MetadataRoute.Sitemap = [];

  try {
    await connectDB();

    const [docs, projects] = await Promise.all([
      Article.find({ status: "published" }).lean(),
      Project.find().select("slug updatedAt").sort({ sortOrder: 1 }).lean(),
    ]);

    if (docs.length > 0) {
      articleEntries = docs.map((doc) => ({
        url: `${siteUrl}/blog/${doc.slug}`,
        lastModified: doc.updatedAt || doc.publishedAt || now,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
    }

    projectEntries = projects.map((project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      lastModified: project.updatedAt || now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));
  } catch {
    // keep fallback articles; projects filled from seeds below if empty
  }

  if (!projectEntries.length) {
    const { caseStudies } = await import("@/lib/projects");
    projectEntries = caseStudies.map((project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    }));
  }

  return [...staticPages, ...projectEntries, ...articleEntries];
}
