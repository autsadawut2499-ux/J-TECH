"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ContentBlockEditor } from "@/components/admin/ContentBlockEditor";
import {
  blocksFromPlainContent,
  createContentBlock,
  firstBlockImage,
  normalizeContentBlocks,
  type ContentBlock,
} from "@/lib/content-blocks";

type ArticleEditorProps = {
  id?: string;
  initial?: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverUrl: string;
    status: "draft" | "published";
    blocks?: ContentBlock[];
  };
};

function initialBlocks(initial?: ArticleEditorProps["initial"]): ContentBlock[] {
  const fromBlocks = normalizeContentBlocks(initial?.blocks);
  if (fromBlocks.length) return fromBlocks;
  const fromContent = blocksFromPlainContent(initial?.content || "");
  if (fromContent.length) {
    if (initial?.coverUrl && !fromContent[0].imageUrl) {
      fromContent[0] = {
        ...fromContent[0],
        imageUrl: initial.coverUrl,
        imageAlt: initial.title || "",
      };
    }
    return fromContent;
  }
  if (initial?.coverUrl || initial?.content) {
    return [
      createContentBlock({
        heading: "",
        text: initial?.content || "",
        imageUrl: initial?.coverUrl || "",
        imageAlt: initial?.title || "",
      }),
    ];
  }
  return [createContentBlock()];
}

export function ArticleEditor({ id, initial }: ArticleEditorProps) {
  const router = useRouter();
  const [blocks, setBlocks] = useState<ContentBlock[]>(() =>
    initialBlocks(initial),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const coverPreview = useMemo(
    () => firstBlockImage(blocks) || initial?.coverUrl || "",
    [blocks, initial?.coverUrl],
  );

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const normalized = normalizeContentBlocks(blocks);
    const payload = {
      title: form.get("title"),
      slug: form.get("slug"),
      excerpt: form.get("excerpt"),
      status: form.get("status"),
      blocks: normalized,
      coverUrl: coverPreview,
    };

    try {
      const res = await fetch(id ? `/api/articles/${id}` : "/api/articles", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.push("/admin/articles");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6">
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">ชื่อบทความ</span>
        <input
          name="title"
          required
          defaultValue={initial?.title}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">
          รหัส URL (slug) — แนะนำภาษาอังกฤษ เช่น it-outsource-tips
        </span>
        <input
          name="slug"
          defaultValue={initial?.slug}
          placeholder="เว้นว่างแล้วระบบจะสร้างจากชื่อบทความ"
          className={fieldClass}
        />
        {initial?.slug ? (
          <span className="mt-1 block text-xs text-[var(--muted)]">
            ลิงก์บนเว็บ: /blog/{initial.slug}
          </span>
        ) : null}
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">สรุปสั้น</span>
        <textarea
          name="excerpt"
          rows={2}
          defaultValue={initial?.excerpt}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">สถานะ</span>
        <select
          name="status"
          defaultValue={initial?.status || "published"}
          className={fieldClass}
        >
          <option value="published">เผยแพร่แล้ว (แสดงบนเว็บ)</option>
          <option value="draft">ฉบับร่าง (ยังไม่โชว์บนเว็บ)</option>
        </select>
        <span className="mt-1 block text-xs text-[var(--muted)]">
          เลือก “เผยแพร่แล้ว” ถึงจะเปิดดูได้ที่ /blog/ชื่อ-slug — ฉบับร่างจะขึ้น 404
        </span>
      </label>

      <ContentBlockEditor
        blocks={blocks}
        onChange={setBlocks}
        uploadFolder="articles"
        onError={setError}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold transition disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกบทความ"}
      </button>
    </form>
  );
}
