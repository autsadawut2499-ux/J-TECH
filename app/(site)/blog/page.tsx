import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";
import {
  blogArticleFromDoc,
  fallbackArticles,
  type BlogArticle,
} from "@/lib/articles";
import { connectDB } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "บทความความรู้ไอที CCTV และ IT Outsource",
  description:
    "บทความและความรู้ด้าน IT Outsource, Network, CCTV, Access Control และ Gate Barrier จากบริษัท เจที แอบโซลูท จำกัด สำหรับองค์กรและโครงการ",
  path: "/blog",
  keywords: ["บทความ IT", "CCTV", "IT Outsource", "เจที แอบโซลูท"],
});

export const revalidate = 60;

async function loadArticles(): Promise<BlogArticle[]> {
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
}

export default async function BlogPage() {
  const articles = await loadArticles();

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "บทความความรู้ไอที CCTV และ IT Outsource",
    description:
      "บทความจากบริษัท เจที แอบโซลูท จำกัด ด้าน IT Outsource และระบบความปลอดภัย",
    url: "/blog",
    hasPart: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      description: article.excerpt,
      url: `/blog/${article.slug}`,
      datePublished: article.publishedAt,
    })),
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <PageBanner
        eyebrow="บทความ"
        title="ความรู้ไอทีเพื่อองค์กรและโครงการ"
        description="เนื้อหาด้าน IT Outsource, CCTV และระบบความปลอดภัย เพื่อช่วยตัดสินใจวางระบบและคุมงบ"
      />

      <section
        className="mx-auto max-w-6xl px-5 py-16 sm:px-8"
        aria-labelledby="blog-list-heading"
      >
        <h2 id="blog-list-heading" className="sr-only">
          รายการบทความทั้งหมด
        </h2>

        {articles.length === 0 ? (
          <p className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-8 text-[var(--muted)]">
            ยังไม่มีบทความเผยแพร่ — แอดมินสามารถเพิ่มได้จากหลังบ้าน
          </p>
        ) : (
          <ul className="grid list-none gap-6 p-0 md:grid-cols-2">
            {articles.map((article) => (
              <li key={article.slug}>
                <article className="h-full overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-sm transition hover:-translate-y-1 hover:border-[var(--blue)]">
                  <Link
                    href={`/blog/${article.slug}`}
                    className="block h-full"
                  >
                    <div className="relative aspect-[16/9]">
                      <Image
                        src={article.coverUrl || "/images/hero-smart-city.png"}
                        alt={`${article.title} — บทความ IT Outsource CCTV | JT Absolute`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-semibold text-[var(--foreground)]">
                        {article.title}
                      </h3>
                      <p className="mt-3 line-clamp-3 text-sm text-[var(--muted)]">
                        {article.excerpt}
                      </p>
                      <time
                        className="mt-4 block text-xs text-[var(--muted)]"
                        dateTime={article.publishedAt}
                      >
                        {new Date(article.publishedAt).toLocaleDateString(
                          "th-TH",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </time>
                      <span className="mt-3 inline-block text-sm font-medium text-[var(--blue)]">
                        อ่านต่อ →
                      </span>
                    </div>
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
