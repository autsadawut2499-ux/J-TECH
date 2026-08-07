import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Article } from "@/models/Article";
import { DeleteArticleButton } from "@/components/admin/DeleteArticleButton";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  await connectDB();
  const articles = await Article.find()
    .select("title slug status updatedAt publishedAt")
    .sort({ updatedAt: -1 })
    .limit(200)
    .lean();

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">บทความ</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            บทความที่สถานะ “เผยแพร่แล้ว” จะแสดงที่ /blog — ฉบับร่างยังไม่เปิดบนเว็บ
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold transition"
        >
          + เขียนบทความ
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {articles.length === 0 && (
          <p className="text-[var(--muted)]">ยังไม่มีบทความ</p>
        )}
        {articles.map((article) => {
          const published = article.status === "published";
          return (
            <div
              key={String(article._id)}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm"
            >
              <div>
                <p className="font-medium text-[var(--foreground)]">
                  {article.title}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {published ? "เผยแพร่แล้ว" : "ฉบับร่าง (ยังไม่โชว์บนเว็บ)"} ·
                  /blog/{article.slug}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {published ? (
                  <Link
                    href={`/blog/${article.slug}`}
                    target="_blank"
                    className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--orange)]"
                  >
                    ดูบนเว็บ
                  </Link>
                ) : null}
                <Link
                  href={`/admin/articles/${article._id}`}
                  className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--blue)]"
                >
                  แก้ไข
                </Link>
                <DeleteArticleButton id={String(article._id)} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
