import Image from "next/image";
import type { ContentBlock } from "@/lib/content-blocks";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { contentBlockImageAlt } from "@/lib/seo";

type Props = {
  blocks: ContentBlock[];
  /** ใช้เมื่อยังไม่มีบล็อก — แสดงเนื้อหาเดิม */
  fallbackText?: string;
  className?: string;
  /** ชื่อหน้า/โครงการ สำหรับสร้าง alt ที่สื่อความหมาย */
  contextTitle?: string;
};

export function ContentBlocks({
  blocks,
  fallbackText = "",
  className = "",
  contextTitle,
}: Props) {
  if (!blocks.length) {
    if (!fallbackText.trim()) return null;
    return (
      <div className={className}>
        <ArticleBody content={fallbackText} />
      </div>
    );
  }

  return (
    <div className={`space-y-10 ${className}`}>
      {blocks.map((block) => {
        const alt = contentBlockImageAlt({
          imageAlt: block.imageAlt,
          heading: block.heading,
          contextTitle,
        });

        return (
          <section
            key={block.id}
            className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-sm"
            aria-label={block.heading || undefined}
          >
            {block.imageUrl ? (
              <div className="relative aspect-[16/9] bg-[var(--panel-soft)]">
                <Image
                  src={block.imageUrl}
                  alt={alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                  quality={75}
                  loading="lazy"
                />
              </div>
            ) : null}

            <div className="space-y-3 p-5 sm:p-6">
              {block.heading ? (
                <h2 className="text-xl font-bold text-[var(--blue)] sm:text-2xl">
                  {block.heading}
                </h2>
              ) : null}
              {block.text ? (
                <div className="whitespace-pre-wrap text-base leading-relaxed text-[var(--muted)]">
                  {block.text}
                </div>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
