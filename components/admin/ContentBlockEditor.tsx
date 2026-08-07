"use client";

import Image from "next/image";
import { readResponseJson } from "@/lib/api-json";
import {
  createContentBlock,
  type ContentBlock,
} from "@/lib/content-blocks";
import { isUploadedMediaUrl } from "@/lib/media-url";

type Props = {
  blocks: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  uploadFolder?: string;
  onError?: (message: string) => void;
};

const fieldClass =
  "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

export function ContentBlockEditor({
  blocks,
  onChange,
  uploadFolder = "media",
  onError,
}: Props) {
  function updateBlock(id: string, patch: Partial<ContentBlock>) {
    onChange(
      blocks.map((block) =>
        block.id === id ? { ...block, ...patch } : block,
      ),
    );
  }

  function moveBlock(id: string, direction: -1 | 1) {
    const index = blocks.findIndex((block) => block.id === id);
    if (index < 0) return;
    const next = index + direction;
    if (next < 0 || next >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    onChange(copy.map((block, i) => ({ ...block, sortOrder: i })));
  }

  function removeBlock(id: string) {
    onChange(
      blocks
        .filter((block) => block.id !== id)
        .map((block, i) => ({ ...block, sortOrder: i })),
    );
  }

  async function uploadImage(id: string, file: File) {
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", uploadFolder);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await readResponseJson<{ url?: string; error?: string }>(
        res,
      );
      if (!res.ok || !data.url) {
        throw new Error(data.error || "อัปโหลดไม่สำเร็จ");
      }
      updateBlock(id, {
        imageUrl: data.url,
        imageAlt: blocks.find((b) => b.id === id)?.imageAlt || "",
      });
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "อัปโหลดล้มเหลว");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            บล็อกเนื้อหา (รูป + ข้อความ)
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            แต่ละบล็อกมีหัวข้อ รูปภาพ และคำอธิบายติดกันเป็นชุดเดียวกัน —
            แสดงบนเว็บตามลำดับนี้
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary rounded-lg px-3 py-2 text-sm font-semibold"
          onClick={() =>
            onChange([
              ...blocks,
              createContentBlock({ sortOrder: blocks.length }),
            ])
          }
        >
          + เพิ่มบล็อก
        </button>
      </div>

      {blocks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--panel-soft)] px-4 py-6 text-center text-sm text-[var(--muted)]">
          ยังไม่มีบล็อก — กด “เพิ่มบล็อก” เพื่อใส่รูปและข้อความคู่กัน
        </p>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, index) => (
            <article
              key={block.id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-sm"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--blue)]">
                  บล็อกที่ {index + 1}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-[var(--line)] px-2 py-1 text-xs"
                    disabled={index === 0}
                    onClick={() => moveBlock(block.id, -1)}
                  >
                    ขึ้น
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-[var(--line)] px-2 py-1 text-xs"
                    disabled={index === blocks.length - 1}
                    onClick={() => moveBlock(block.id, 1)}
                  >
                    ลง
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-red-300 px-2 py-1 text-xs text-red-600"
                    onClick={() => removeBlock(block.id)}
                  >
                    ลบ
                  </button>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
                <div className="space-y-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel-soft)]">
                    {block.imageUrl ? (
                      <Image
                        src={block.imageUrl}
                        alt={block.imageAlt || block.heading || "ภาพบล็อก"}
                        fill
                        className="object-cover"
                        sizes="220px"
                        unoptimized={isUploadedMediaUrl(block.imageUrl)}
                      />
                    ) : (
                      <div className="grid h-full place-items-center px-3 text-center text-xs text-[var(--muted)]">
                        ยังไม่มีรูปในบล็อกนี้
                      </div>
                    )}
                  </div>
                  <label className="btn-secondary inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-3 py-2 text-xs font-semibold">
                    {block.imageUrl ? "เปลี่ยนรูป" : "อัปโหลดรูป"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void uploadImage(block.id, file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {block.imageUrl ? (
                    <button
                      type="button"
                      className="w-full rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)]"
                      onClick={() =>
                        updateBlock(block.id, { imageUrl: "", imageAlt: "" })
                      }
                    >
                      ลบรูปออกจากบล็อก
                    </button>
                  ) : null}
                </div>

                <div className="space-y-3">
                  <label className="block text-sm">
                    <span className="mb-1 block text-[var(--muted)]">
                      หัวข้อบล็อก
                    </span>
                    <input
                      className={fieldClass}
                      value={block.heading}
                      onChange={(e) =>
                        updateBlock(block.id, { heading: e.target.value })
                      }
                      placeholder="เช่น ภาพรวมโครงการ / จุดติดตั้ง"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block text-[var(--muted)]">
                      ข้อความในบล็อก
                    </span>
                    <textarea
                      rows={5}
                      className={fieldClass}
                      value={block.text}
                      onChange={(e) =>
                        updateBlock(block.id, { text: e.target.value })
                      }
                      placeholder="คำอธิบายที่อยู่คู่กับรูปภาพนี้"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block text-[var(--muted)]">
                      คำอธิบายรูป (alt)
                    </span>
                    <input
                      className={fieldClass}
                      value={block.imageAlt}
                      onChange={(e) =>
                        updateBlock(block.id, { imageAlt: e.target.value })
                      }
                      placeholder="อธิบายภาพสั้น ๆ"
                    />
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
