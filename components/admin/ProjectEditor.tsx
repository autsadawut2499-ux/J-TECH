"use client";

import Image from "next/image";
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
import { isUploadedMediaUrl } from "@/lib/media-url";

type ProjectEditorProps = {
  id?: string;
  initial?: {
    title: string;
    slug: string;
    summary: string;
    body: string;
    coverUrl: string;
    stats: string;
    highlight?: string;
    sortOrder: number;
    blocks?: ContentBlock[];
  };
};

function initialBlocks(initial?: ProjectEditorProps["initial"]): ContentBlock[] {
  const fromBlocks = normalizeContentBlocks(initial?.blocks);
  if (fromBlocks.length) return fromBlocks;

  const fromBody = blocksFromPlainContent(initial?.body || "");
  if (fromBody.length) {
    if (initial?.coverUrl && !fromBody[0].imageUrl) {
      fromBody[0] = {
        ...fromBody[0],
        imageUrl: initial.coverUrl,
        imageAlt: initial.title || "",
      };
    }
    return fromBody;
  }

  return [
    createContentBlock({
      heading: "ภาพรวมโครงการ",
      text: initial?.body || "",
      imageUrl: initial?.coverUrl || "",
      imageAlt: initial?.title || "",
    }),
  ];
}

export function ProjectEditor({ id, initial }: ProjectEditorProps) {
  const router = useRouter();
  const [blocks, setBlocks] = useState<ContentBlock[]>(() =>
    initialBlocks(initial),
  );
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl || "");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const resolvedCover = useMemo(
    () => coverUrl || firstBlockImage(blocks) || "",
    [coverUrl, blocks],
  );

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  async function uploadCover(file: File) {
    setUploadingCover(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "projects");
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "อัปโหลดรูปไม่สำเร็จ");
      }
      setCoverUrl(data.url);
      setBlocks((prev) => {
        if (!prev.length) return prev;
        const next = [...prev];
        next[0] = { ...next[0], imageUrl: data.url };
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setUploadingCover(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const normalized = normalizeContentBlocks(blocks);
    const payload = {
      title: form.get("title"),
      slug: form.get("slug"),
      summary: form.get("summary"),
      stats: form.get("stats"),
      highlight: form.get("highlight") || form.get("stats"),
      sortOrder: Number(form.get("sortOrder") || 0),
      blocks: normalized,
      coverUrl: resolvedCover,
    };

    try {
      const res = await fetch(id ? `/api/projects/${id}` : "/api/projects", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6">
      <section className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          การ์ดผลงานบนหน้าเว็บ
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          ข้อมูลนี้แสดงในส่วน &quot;ผลงานและความสำเร็จ&quot; บนหน้าแรก
        </p>

        <div className="mt-5 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--muted)]">ชื่อโครงการ</span>
            <input
              name="title"
              required
              defaultValue={initial?.title}
              placeholder="เช่น สนามบินขอนแก่น"
              className={fieldClass}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                แท็กหมวด / สเกลงาน
              </span>
              <input
                name="stats"
                required
                defaultValue={initial?.stats}
                placeholder="เช่น Terminal Security"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ข้อความไฮไลต์บนภาพ
              </span>
              <input
                name="highlight"
                defaultValue={initial?.highlight || initial?.stats}
                placeholder="ข้อความสั้นบนภาพปก"
                className={fieldClass}
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block text-[var(--muted)]">คำอธิบายสั้น</span>
            <textarea
              name="summary"
              required
              rows={3}
              defaultValue={initial?.summary}
              placeholder="สรุปผลงานที่แสดงใต้ชื่อโครงการ"
              className={fieldClass}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ลิงก์รายละเอียด (slug)
              </span>
              <input
                name="slug"
                defaultValue={initial?.slug}
                placeholder="เช่น khon-kaen-airport"
                className={fieldClass}
              />
              <span className="mt-1 block text-xs text-[var(--muted)]">
                SEO: ใช้ภาษาอังกฤษคั่นด้วยขีด เช่น khon-kaen-airport →
                /projects/khon-kaen-airport
              </span>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ลำดับแสดงผล
              </span>
              <input
                name="sortOrder"
                type="number"
                defaultValue={initial?.sortOrder ?? 0}
                className={fieldClass}
              />
            </label>
          </div>

          <div className="block text-sm">
            <span className="mb-1 block text-[var(--muted)]">ภาพปกการ์ด</span>
            <div className="flex flex-wrap items-start gap-4">
              <div className="relative h-36 w-56 overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--panel-soft)]">
                {resolvedCover ? (
                  <Image
                    src={resolvedCover}
                    alt="ภาพปก"
                    fill
                    className="object-cover"
                    unoptimized={isUploadedMediaUrl(resolvedCover)}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[var(--muted)]">
                    ยังไม่มีรูป
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <label className="inline-flex cursor-pointer rounded-lg border border-[var(--line)] px-3 py-2 text-sm text-[var(--blue)] hover:bg-[var(--panel-soft)]">
                  {uploadingCover ? "กำลังอัปโหลด..." : "อัปโหลดภาพปก"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingCover}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void uploadCover(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                <input
                  type="text"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="URL หลังอัปโหลด (Vercel Blob หรือ /uploads/...)"
                  className={fieldClass}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          เนื้อหาหน้ารายละเอียด (ไม่บังคับ)
        </h2>
        <p className="mt-1 mb-4 text-sm text-[var(--muted)]">
          บล็อกรูป + ข้อความสำหรับหน้า /projects/...
        </p>
        <ContentBlockEditor
          blocks={blocks}
          onChange={setBlocks}
          uploadFolder="projects"
          onError={setError}
        />
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading || uploadingCover}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold transition disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกผลงาน"}
      </button>
    </form>
  );
}
