import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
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
import {
  blogPostingJsonLd,
  breadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const revalidate = 60;
/** อนุญาต slug จากฐานข้อมูลที่ยังไม่ได้อยู่ใน generateStaticParams */
export const dynamicParams = true;

/** slug เก่าที่ยาวเกิน filesystem limit → slug ใหม่ */
const BLOG_SLUG_ALIASES: Record<string, string> = {
  "5-สัญญาณเตือนภัย-ว่าถึงเวลาที่อาคารสํานักงานและธุรกิจของคุณต้องอัปเกรดระบบรักษาความปลอดภัย-cctv-access-control":
    "upgrade-office-security-cctv-access-control",
};

type Props = { params: Promise<{ slug: string }> };

function resolveBlogSlug(slug: string) {
  const normalized = decodeURIComponent(slug).trim();
  return BLOG_SLUG_ALIASES[normalized] || normalized;
}

async function loadArticle(slug: string): Promise<BlogArticle | null> {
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
}

/** Vercel/Linux path limit — slug ยาวเกินจะทำให้ prerender พัง (ENAMETOOLONG) */
const MAX_STATIC_SLUG_BYTES = 120;

function canPrerenderSlug(slug: string) {
  return Buffer.byteLength(slug, "utf8") <= MAX_STATIC_SLUG_BYTES;
}

export async function generateStaticParams() {
  try {
    await connectDB();
    const docs = await Article.find({ status: "published" })
      .select("slug")
      .lean();
    const fromDb = docs
      .map((doc) => doc.slug)
      .filter((slug): slug is string => Boolean(slug) && canPrerenderSlug(slug))
      .map((slug) => ({ slug }));
    if (fromDb.length) return fromDb;
  } catch {
    // use fallbacks
  }
  return fallbackArticles
    .filter((article) => canPrerenderSlug(article.slug))
    .map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resolved = resolveBlogSlug(slug);
  const article = await loadArticle(resolved);
  if (!article) {
    return buildPageMetadata({
      title: "ไม่พบบทความ",
      description: "ไม่พบบทความที่ต้องการ",
      path: `/blog/${resolved}`,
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
  const resolved = resolveBlogSlug(slug);
  if (resolved !== decodeURIComponent(slug).trim()) {
    permanentRedirect(`/blog/${resolved}`);
  }

  const article = await loadArticle(resolved);
  if (!article) notFound();

  return (
    <div className="min-h-screen">
      <JsonLd
        data={[
          blogPostingJsonLd({
            title: article.title,
            excerpt: article.excerpt,
            slug: article.slug,
            coverUrl: article.coverUrl,
            publishedAt: article.publishedAt,
            updatedAt: article.updatedAt,
          }),
          breadcrumbJsonLd([
            { name: "หน้าหลัก", path: "/" },
            { name: "บทความ", path: "/blog" },
            { name: article.title, path: `/blog/${article.slug}` },
          ]),
        ]}
      />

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
