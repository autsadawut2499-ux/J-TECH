"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ContentBlockEditor } from "@/components/admin/ContentBlockEditor";
import {
  createContentBlock,
  normalizeContentBlocks,
  type ContentBlock,
} from "@/lib/content-blocks";

type Spec = { label: string; value: string };

type PackageEditorProps = {
  id?: string;
  initial?: {
    packageKey: string;
    name: string;
    subtitle: string;
    price: string;
    unit: string;
    note: string;
    badge: string;
    featured: boolean;
    active: boolean;
    sortOrder: number;
    specs: Spec[];
    features: string[];
    blocks?: ContentBlock[];
  };
};

export function PackageEditor({ id, initial }: PackageEditorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [specs, setSpecs] = useState<Spec[]>(
    initial?.specs?.length
      ? initial.specs
      : [
          { label: "จำนวนกล้อง", value: "" },
          { label: "ความละเอียด", value: "" },
        ],
  );
  const [featuresText, setFeaturesText] = useState(
    (initial?.features || []).join("\n"),
  );
  const [blocks, setBlocks] = useState<ContentBlock[]>(() => {
    const existing = normalizeContentBlocks(initial?.blocks);
    if (existing.length) return existing;
    return [
      createContentBlock({
        heading: initial?.name || "รายละเอียดแพ็กเกจ",
        text: initial?.subtitle || "",
      }),
    ];
  });

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);

    const payload = {
      packageKey: form.get("packageKey"),
      name: form.get("name"),
      subtitle: form.get("subtitle"),
      price: form.get("price"),
      unit: form.get("unit"),
      note: form.get("note"),
      badge: form.get("badge"),
      featured: form.get("featured") === "on",
      active: form.get("active") === "on",
      sortOrder: Number(form.get("sortOrder") || 0),
      specs: specs.filter((s) => s.label.trim() || s.value.trim()),
      features: featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      blocks: normalizeContentBlocks(blocks),
    };

    try {
      const res = await fetch(id ? `/api/packages/${id}` : "/api/packages", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.push("/admin/packages");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อแพ็กเกจ</span>
          <input
            name="name"
            required
            defaultValue={initial?.name}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">
            รหัสแพ็กเกจ (เช่น basic / standard)
          </span>
          <input
            name="packageKey"
            required
            defaultValue={initial?.packageKey}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">คำอธิบายสั้น</span>
        <input
          name="subtitle"
          defaultValue={initial?.subtitle}
          className={fieldClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">ราคา (แสดงผล)</span>
          <input
            name="price"
            required
            defaultValue={initial?.price}
            placeholder="59,900"
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">หน่วย</span>
          <input
            name="unit"
            defaultValue={initial?.unit || "บาท"}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">หมายเหตุราคา</span>
        <input name="note" defaultValue={initial?.note} className={fieldClass} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">
            ป้ายกำกับ (เช่น แนะนำ)
          </span>
          <input
            name="badge"
            defaultValue={initial?.badge}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ลำดับแสดงผล</span>
          <input
            name="sortOrder"
            type="number"
            defaultValue={initial?.sortOrder ?? 0}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={initial?.featured}
          />
          แพ็กเกจแนะนำ (ไฮไลต์)
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={initial?.active ?? true}
          />
          แสดงบนเว็บไซต์
        </label>
      </div>

      <ContentBlockEditor
        blocks={blocks}
        onChange={setBlocks}
        uploadFolder="media"
        onError={setError}
      />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-[var(--foreground)]">
            สเปกหลัก
          </p>
          <button
            type="button"
            className="text-sm text-[var(--blue)]"
            onClick={() => setSpecs((s) => [...s, { label: "", value: "" }])}
          >
            + เพิ่มสเปก
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((spec, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input
                value={spec.label}
                placeholder="ชื่อสเปก"
                className={fieldClass}
                onChange={(e) => {
                  const next = [...specs];
                  next[index] = { ...next[index], label: e.target.value };
                  setSpecs(next);
                }}
              />
              <input
                value={spec.value}
                placeholder="ค่า"
                className={fieldClass}
                onChange={(e) => {
                  const next = [...specs];
                  next[index] = { ...next[index], value: e.target.value };
                  setSpecs(next);
                }}
              />
              <button
                type="button"
                className="rounded-lg border border-red-300 px-3 text-sm text-red-600"
                onClick={() => setSpecs((s) => s.filter((_, i) => i !== index))}
              >
                ลบ
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">
          คุณสมบัติ (หนึ่งบรรทัดต่อ 1 รายการ)
        </span>
        <textarea
          rows={8}
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
          className={fieldClass}
          placeholder={"กล้องกันน้ำ\nดูภาพผ่านมือถือ"}
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold transition disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกแพ็กเกจ"}
      </button>
    </form>
  );
}
