import { notFound } from "next/navigation";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import type { ContentBlock } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { Article } from "@/models/Article";

type Props = { params: Promise<{ id: string }> };

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const article = await Article.findById(id).lean();
  if (!article) notFound();

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">แก้ไขบทความ</h1>
      <ArticleEditor
        id={String(article._id)}
        initial={{
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          coverUrl: article.coverUrl,
          status: article.status,
          blocks: ((article.blocks || []) as ContentBlock[]).map((block) => ({
            id: block.id,
            sortOrder: block.sortOrder ?? 0,
            heading: block.heading || "",
            text: block.text || "",
            imageUrl: block.imageUrl || "",
            imageAlt: block.imageAlt || "",
          })),
        }}
      />
    </div>
  );
}
