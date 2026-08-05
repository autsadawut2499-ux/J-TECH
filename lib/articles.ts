import type { ContentBlock } from "@/lib/content-blocks";
import {
  blocksFromPlainContent,
  createContentBlock,
  firstBlockImage,
  normalizeContentBlocks,
} from "@/lib/content-blocks";

export type BlogArticle = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  publishedAt: string;
  updatedAt?: string;
  blocks: ContentBlock[];
};

type BlogArticleSeed = Omit<BlogArticle, "blocks">;

const articleSeeds: BlogArticleSeed[] = [
  {
    title: "IT Outsource คุ้มค่าอย่างไรสำหรับองค์กรขนาดกลาง",
    slug: "it-outsource-worth-it",
    excerpt:
      "สรุปข้อดีของการจ้างทีม IT Outsource เทียบกับการจ้างพนักงานประจำ พร้อมแนวทางคุมงบรายเดือนเริ่มต้น 4,990 บาท",
    coverUrl: "/images/hero-smart-city.png",
    publishedAt: "2026-01-15T00:00:00.000Z",
    content: `## IT Outsource คืออะไร

IT Outsource คือการมอบหมายงานดูแลระบบไอทีให้องค์กรภายนอกที่มีทีมผู้เชี่ยวชาญ ช่วยลดต้นทุนจ้างประจำ และเพิ่มความต่อเนื่องของระบบ

## คุ้มค่าอย่างไรเมื่อเทียบจ้างพนักงานประจำ

### ลดต้นทุนคงที่
องค์กรไม่ต้องแบกเงินเดือน สวัสดิการ และค่าฝึกอบรมของทีมไอทีเต็มอัตรา

### ได้ทีมหลายทักษะในงบเดียว
ครอบคลุม Network, Server, Helpdesk และงานหน้างาน โดยไม่ต้องจ้างหลายตำแหน่ง

## แพ็กเกจเริ่มต้นที่คุมงบได้

สำหรับองค์กรที่ต้องการความเสถียรของระบบเครือข่าย CCTV และ Helpdesk แพ็กเกจดูแลรายเดือนเริ่มต้นที่ 4,990 บาท/เดือน ช่วยวางแผนค่าใช้จ่ายได้ชัดเจน

## สรุป

หากองค์กรต้องการความเสถียร คุมงบได้ และมีทีมตอบสนองเมื่อเกิดปัญหา IT Outsource เป็นทางเลือกที่คุ้มค่าสำหรับการเติบโตระยะยาว`,
  },
  {
    title: "เลือกติดตั้ง CCTV อย่างไรให้เหมาะกับโรงงานและหมู่บ้าน",
    slug: "how-to-choose-cctv-for-factory-village",
    excerpt:
      "แนวทางเลือกจำนวนจุดติดตั้ง มุมกล้อง และการเชื่อมต่อระบบ สำหรับโรงงานและโครงการหมู่บ้าน",
    coverUrl: "/images/hero-smart-city.png",
    publishedAt: "2026-02-01T00:00:00.000Z",
    content: `## ทำไมจำนวนจุด CCTV ถึงสำคัญ

จำนวนจุดติดตั้งที่เหมาะสมช่วยให้ครอบคลุมพื้นที่เสี่ยง โดยไม่สิ้นเปลืองงบเกินจำเป็น

## สำหรับโรงงาน

### จุดเสี่ยงหลัก
ประตูเข้า-ออก โกดัง สายพานผลิต และพื้นที่เก็บทรัพย์สิน

### โครงข่ายและ Wi-Fi
โรงงานขนาดใหญ่ควรวางจุดเครือข่ายรองรับการดูภาพและการบำรุงรักษา

## สำหรับหมู่บ้าน / โครงการ

เน้นรั้วรอบโครงการ ทางเข้าหลัก และจุดอับสายตา พร้อม Gate Barrier เพื่อคุมยานพาหนะ

## สรุปแนวทาง

สำรวจหน้างานก่อนออกแบบ จะช่วยให้ได้ระบบที่ใช้งานจริง คุมงบ และขยายเพิ่มในอนาคตได้`,
  },
];

function withArticleBlocks(seed: BlogArticleSeed): BlogArticle {
  const blocks = blocksFromPlainContent(seed.content).map((block, index) =>
    index === 0 && seed.coverUrl && !block.imageUrl
      ? {
          ...block,
          imageUrl: seed.coverUrl,
          imageAlt: seed.title,
        }
      : block,
  );

  return {
    ...seed,
    coverUrl: firstBlockImage(blocks) || seed.coverUrl,
    blocks:
      blocks.length > 0
        ? blocks
        : [
            createContentBlock({
              text: seed.content,
              imageUrl: seed.coverUrl,
              imageAlt: seed.title,
            }),
          ],
  };
}

/** Fallback SEO articles when MongoDB has no published posts yet */
export const fallbackArticles: BlogArticle[] =
  articleSeeds.map(withArticleBlocks);

export function getFallbackArticle(slug: string) {
  return fallbackArticles.find((article) => article.slug === slug) ?? null;
}

export function blogArticleFromDoc(doc: {
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  coverUrl?: string;
  publishedAt?: Date | string | null;
  updatedAt?: Date | string | null;
  blocks?: ContentBlock[];
}): BlogArticle {
  const stored = normalizeContentBlocks(doc.blocks);
  const blocks =
    stored.length > 0
      ? stored
      : withArticleBlocks({
          title: doc.title,
          slug: doc.slug,
          excerpt: doc.excerpt || "",
          content: doc.content || "",
          coverUrl: doc.coverUrl || "/images/hero-smart-city.png",
          publishedAt: new Date().toISOString(),
        }).blocks;

  return {
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt || "",
    content: doc.content || "",
    coverUrl: firstBlockImage(blocks) || doc.coverUrl || "",
    publishedAt: doc.publishedAt
      ? new Date(doc.publishedAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : undefined,
    blocks,
  };
}
