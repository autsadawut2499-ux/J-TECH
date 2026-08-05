export type ContentBlock = {
  id: string;
  sortOrder: number;
  heading: string;
  text: string;
  imageUrl: string;
  imageAlt: string;
};

export function createContentBlock(
  partial: Partial<ContentBlock> = {},
): ContentBlock {
  return {
    id:
      partial.id ||
      `block-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sortOrder: partial.sortOrder ?? 0,
    heading: partial.heading || "",
    text: partial.text || "",
    imageUrl: partial.imageUrl || "",
    imageAlt: partial.imageAlt || "",
  };
}

export function normalizeContentBlocks(input: unknown): ContentBlock[] {
  if (!Array.isArray(input)) return [];

  return input
    .map((raw, index) => {
      const item = raw as Partial<ContentBlock>;
      const heading = String(item.heading || "").trim();
      const text = String(item.text || "").trim();
      const imageUrl = String(item.imageUrl || "").trim();
      const imageAlt = String(item.imageAlt || "").trim();

      if (!heading && !text && !imageUrl) return null;

      return createContentBlock({
        id: item.id ? String(item.id) : undefined,
        sortOrder: Number(item.sortOrder ?? index),
        heading,
        text,
        imageUrl,
        imageAlt,
      });
    })
    .filter((block): block is ContentBlock => Boolean(block))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((block, index) => ({ ...block, sortOrder: index }));
}

/** รวมข้อความจากบล็อกไว้ในฟิลด์ legacy (content/body) เพื่อความเข้ากันได้ */
export function blocksToPlainText(blocks: ContentBlock[]): string {
  return blocks
    .map((block) => {
      const parts: string[] = [];
      if (block.heading) parts.push(`## ${block.heading}`);
      if (block.text) parts.push(block.text);
      return parts.join("\n\n");
    })
    .filter(Boolean)
    .join("\n\n");
}

/** สร้างบล็อกจากเนื้อหาข้อความเดิม (markdown หัวข้อ ##) */
export function blocksFromPlainContent(content: string): ContentBlock[] {
  const text = String(content || "").trim();
  if (!text) return [];

  const chunks = text.split(/\n(?=## )/);
  return chunks
    .map((chunk, index) => {
      const lines = chunk.trim().split("\n");
      const first = lines[0] || "";
      if (first.startsWith("## ")) {
        return createContentBlock({
          sortOrder: index,
          heading: first.slice(3).trim(),
          text: lines.slice(1).join("\n").trim(),
        });
      }
      return createContentBlock({
        sortOrder: index,
        text: chunk.trim(),
      });
    })
    .filter((block) => block.heading || block.text);
}

/** รวม gallery + body เดิมเป็นบล็อกรูป+ข้อความ */
export function blocksFromProjectLegacy(input: {
  body?: string;
  coverUrl?: string;
  title?: string;
  gallery?: Array<{ src: string; alt?: string; caption?: string }>;
}): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const body = String(input.body || "").trim();
  const coverUrl = String(input.coverUrl || "").trim();

  if (body || coverUrl) {
    blocks.push(
      createContentBlock({
        sortOrder: 0,
        heading: input.title ? "ภาพรวมโครงการ" : "",
        text: body,
        imageUrl: coverUrl,
        imageAlt: input.title || "",
      }),
    );
  }

  (input.gallery || []).forEach((item, index) => {
    if (!item?.src) return;
    // ข้ามรูปที่ซ้ำกับภาพปกในบล็อกแรก
    if (item.src === coverUrl && blocks.length > 0) return;
    blocks.push(
      createContentBlock({
        sortOrder: blocks.length + index,
        heading: item.caption || "",
        text: "",
        imageUrl: item.src,
        imageAlt: item.alt || item.caption || "",
      }),
    );
  });

  return normalizeContentBlocks(blocks);
}

export function firstBlockImage(blocks: ContentBlock[]): string {
  return blocks.find((block) => block.imageUrl)?.imageUrl || "";
}
