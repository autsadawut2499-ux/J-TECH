import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentBlocks } from "@/components/content/ContentBlocks";
import { PageBanner } from "@/components/layout/PageBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  blogArticleFromDoc,
  fallbackArticles,
  getFallbackArticle,
  type BlogArticle,
} from "@/lib/articles";
import { connectDB } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;
/** อนุญาต slug จากฐานข้อมูลที่ยังไม่ได้อยู่ใน generateStaticParams */
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

async function loadArticle(slug: string): Promise<BlogArticle | null> {
  const normalized = decodeURIComponent(slug).trim();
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
}

export async function generateStaticParams() {
  try {
    await connectDB();
    const docs = await Article.find({ status: "published" })
      .select("slug")
      .lean();
    const fromDb = docs
      .map((doc) => doc.slug)
      .filter(Boolean)
      .map((slug) => ({ slug }));
    if (fromDb.length) return fromDb;
  } catch {
    // use fallbacks
  }
  return fallbackArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) {
    return buildPageMetadata({
      title: "ไม่พบบทความ",
      description: "ไม่พบบทความที่ต้องการ",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${article.slug}`,
    image: article.coverUrl,
    imageAlt: `${article.title} — บทความ JT Absolute`,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt || article.publishedAt,
    keywords: [article.title, "IT Outsource", "CCTV", "เจที แอบโซลูท"],
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const article = await loadArticle(slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    image: [absoluteUrl(article.coverUrl)],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      "@type": "Organization",
      name: "บริษัท เจที แอบโซลูท จำกัด",
    },
    publisher: {
      "@type": "Organization",
      name: "บริษัท เจที แอบโซลูท จำกัด",
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blog/${article.slug}`),
    },
  };

  return (
    <div className="min-h-screen">
      <JsonLd data={jsonLd} />

      <PageBanner
        eyebrow="บทความ"
        title={article.title}
        description={article.excerpt}
      />

      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <nav aria-label="breadcrumb" className="text-sm text-[var(--muted)]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[var(--blue)]">
                หน้าหลัก
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/blog" className="hover:text-[var(--blue)]">
                บทความ
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-[var(--foreground)]">{article.title}</li>
          </ol>
        </nav>

        <header className="mt-6">
          <p className="text-sm text-[var(--muted)]">
            เผยแพร่เมื่อ{" "}
            <time dateTime={article.publishedAt}>
              {new Date(article.publishedAt).toLocaleDateString("th-TH", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          </p>
        </header>

        <section className="mt-8">
          <ContentBlocks
            blocks={article.blocks}
            fallbackText={article.content}
            contextTitle={article.title}
          />
        </section>

        <footer className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/blog"
            className="btn-secondary inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold"
          >
            ← กลับไปบทความทั้งหมด
          </Link>
          <Link
            href="/#contact"
            className="btn-primary inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold"
          >
            ขอใบเสนอราคาด่วน
          </Link>
        </footer>
      </article>
    </div>
  );
}
