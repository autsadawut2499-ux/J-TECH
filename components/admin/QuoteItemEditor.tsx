"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORY_LABELS,
  QUOTE_CATEGORY_OPTIONS,
} from "@/lib/quote-calc";

type Props = {
  id?: string;
  initial?: {
    itemKey: string;
    category: string;
    name: string;
    description: string;
    unitPrice: number;
    unit: string;
    minQty: number;
    maxQty: number;
    step: number;
    defaultQty: number;
    allowQuantity: boolean;
    selection: "single" | "multi" | "qty";
    active: boolean;
    sortOrder: number;
  };
};

export function QuoteItemEditor({ id, initial }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = {
      itemKey: form.get("itemKey"),
      category: form.get("category"),
      name: form.get("name"),
      description: form.get("description"),
      unitPrice: Number(form.get("unitPrice") || 0),
      unit: form.get("unit"),
      minQty: Number(form.get("minQty") || 0),
      maxQty: Number(form.get("maxQty") || 999),
      step: Number(form.get("step") || 1),
      defaultQty: Number(form.get("defaultQty") || 0),
      allowQuantity: form.get("allowQuantity") === "on",
      selection: form.get("selection"),
      active: form.get("active") === "on",
      sortOrder: Number(form.get("sortOrder") || 0),
    };

    try {
      const res = await fetch(
        id ? `/api/quote-items/${id}` : "/api/quote-items",
        {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.push("/admin/quote-items");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อรายการ</span>
          <input
            name="name"
            required
            defaultValue={initial?.name}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">รหัสรายการ</span>
          <input
            name="itemKey"
            required
            defaultValue={initial?.itemKey}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">คำอธิบาย</span>
        <textarea
          name="description"
          rows={2}
          defaultValue={initial?.description}
          className={fieldClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">หมวดหมู่</span>
          <select
            name="category"
            defaultValue={initial?.category || "addon"}
            className={fieldClass}
          >
            {QUOTE_CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c] || c}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ราคาต่อหน่วย</span>
          <input
            name="unitPrice"
            type="number"
            min={0}
            required
            defaultValue={initial?.unitPrice ?? 0}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">หน่วย</span>
          <input
            name="unit"
            defaultValue={initial?.unit || "รายการ"}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">จำนวนขั้นต่ำ</span>
          <input
            name="minQty"
            type="number"
            defaultValue={initial?.minQty ?? 0}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">จำนวนสูงสุด</span>
          <input
            name="maxQty"
            type="number"
            defaultValue={initial?.maxQty ?? 999}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ช่วงเพิ่มจำนวน</span>
          <input
            name="step"
            type="number"
            defaultValue={initial?.step ?? 1}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">ค่าเริ่มต้น</span>
          <input
            name="defaultQty"
            type="number"
            defaultValue={initial?.defaultQty ?? 0}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block text-[var(--muted)]">โหมดเลือก</span>
          <select
            name="selection"
            defaultValue={initial?.selection || "multi"}
            className={fieldClass}
          >
            <option value="single">เลือกได้รายการเดียวในหมวด</option>
            <option value="multi">ติ๊กเลือกได้หลายรายการ</option>
            <option value="qty">ใส่จำนวนได้</option>
          </select>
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
            name="allowQuantity"
            defaultChecked={initial?.allowQuantity ?? true}
          />
          ปรับจำนวนได้
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={initial?.active ?? true}
          />
          แสดงในเครื่องคำนวณ
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกรายการ"}
      </button>
    </form>
  );
}
