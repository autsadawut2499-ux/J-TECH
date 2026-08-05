"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BOQ_PRODUCT_CATEGORIES,
  type BoqProductCategoryKey,
} from "@/lib/boq-catalog";
import { formatThb } from "@/lib/quote-calc";

export type BoqProduct = {
  _id: string;
  itemKey: string;
  category: string;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
  active: boolean;
  sortOrder: number;
  maxQty: number;
};

type Props = {
  initialItems: BoqProduct[];
};

type DraftForm = {
  name: string;
  unitPrice: string;
  unit: string;
  description: string;
  active: boolean;
  sortOrder: string;
};

const emptyDraft = (unit = "รายการ"): DraftForm => ({
  name: "",
  unitPrice: "",
  unit,
  description: "",
  active: true,
  sortOrder: "0",
});

export function BoqProductManager({ initialItems }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [tab, setTab] = useState<BoqProductCategoryKey>("camera");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState<DraftForm>(emptyDraft("ตัว"));
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const currentMeta =
    BOQ_PRODUCT_CATEGORIES.find((c) => c.key === tab) ||
    BOQ_PRODUCT_CATEGORIES[0];

  const visible = useMemo(
    () =>
      items
        .filter((item) =>
          (currentMeta.dbCategories as readonly string[]).includes(
            item.category,
          ),
        )
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "th"),
        ),
    [items, currentMeta],
  );

  function flash(ok: string) {
    setMessage(ok);
    setError("");
    setTimeout(() => setMessage(""), 2500);
  }

  async function createItem(e: FormEvent) {
    e.preventDefault();
    setBusyId("new");
    setError("");
    try {
      const res = await fetch("/api/quote-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          category: currentMeta.createCategory,
          unitPrice: Number(draft.unitPrice || 0),
          unit: draft.unit.trim() || currentMeta.defaultUnit,
          description: draft.description.trim(),
          active: draft.active,
          sortOrder: Number(draft.sortOrder || 0),
          minQty: 0,
          maxQty: currentMeta.key === "cable" ? 10000 : 999,
          step: 1,
          defaultQty: 0,
          allowQuantity: true,
          selection: "qty",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างไม่สำเร็จ");

      setItems((prev) => [
        ...prev,
        {
          _id: String(data._id),
          itemKey: data.itemKey,
          category: data.category,
          name: data.name,
          description: data.description || "",
          unitPrice: data.unitPrice,
          unit: data.unit,
          active: data.active !== false,
          sortOrder: data.sortOrder ?? 0,
          maxQty: data.maxQty ?? 999,
        },
      ]);
      setDraft(emptyDraft(currentMeta.defaultUnit));
      setShowAdd(false);
      flash(`เพิ่ม “${data.name}” แล้ว — เมนูเลือกในเครื่องคำนวณอัปเดตทันที`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyId("");
    }
  }

  async function saveItem(item: BoqProduct, patch: Partial<BoqProduct>) {
    setBusyId(item._id);
    setError("");
    try {
      const res = await fetch(`/api/quote-items/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemKey: item.itemKey,
          name: patch.name ?? item.name,
          category: patch.category ?? item.category,
          description: patch.description ?? item.description,
          unitPrice: patch.unitPrice ?? item.unitPrice,
          unit: patch.unit ?? item.unit,
          active: patch.active ?? item.active,
          sortOrder: patch.sortOrder ?? item.sortOrder,
          maxQty: item.maxQty,
          minQty: 0,
          step: 1,
          defaultQty: 0,
          allowQuantity: true,
          selection: "qty",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");

      setItems((prev) =>
        prev.map((row) =>
          row._id === item._id
            ? {
                ...row,
                name: data.name,
                description: data.description || "",
                unitPrice: data.unitPrice,
                unit: data.unit,
                active: data.active !== false,
                sortOrder: data.sortOrder ?? 0,
                category: data.category,
              }
            : row,
        ),
      );
      setEditingId(null);
      flash(`อัปเดต “${data.name}” แล้ว`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyId("");
    }
  }

  async function saveQuickPrice(item: BoqProduct) {
    const raw = priceDrafts[item._id];
    if (raw === undefined) return;
    const unitPrice = Number(raw);
    if (Number.isNaN(unitPrice) || unitPrice < 0) {
      setError("ราคาตั้งต้นไม่ถูกต้อง");
      return;
    }
    await saveItem(item, { unitPrice });
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[item._id];
      return next;
    });
  }

  async function removeItem(item: BoqProduct) {
    if (!confirm(`ลบ “${item.name}” ออกจากรายการสินค้า?`)) return;
    setBusyId(item._id);
    setError("");
    try {
      const res = await fetch(`/api/quote-items/${item._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ลบไม่สำเร็จ");
      setItems((prev) => prev.filter((row) => row._id !== item._id));
      flash(`ลบ “${item.name}” แล้ว`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyId("");
    }
  }

  const field =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm outline-none focus:border-[var(--blue)]";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {BOQ_PRODUCT_CATEGORIES.map((cat) => {
          const count = items.filter((item) =>
            (cat.dbCategories as readonly string[]).includes(item.category),
          ).length;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setTab(cat.key);
                setShowAdd(false);
                setEditingId(null);
                setDraft(emptyDraft(cat.defaultUnit));
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                tab === cat.key
                  ? "bg-[var(--blue)] text-white"
                  : "border border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
              }`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              {currentMeta.label}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {currentMeta.description} — รายการที่เปิดใช้งานจะแสดงในเมนูเลือก
              ของเครื่องคำนวณต้นทุนพร้อมราคาตั้งต้น
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowAdd((v) => !v);
              setEditingId(null);
              setDraft(emptyDraft(currentMeta.defaultUnit));
            }}
            className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
          >
            {showAdd ? "ปิดฟอร์ม" : "+ เพิ่มสินค้าในหมวดนี้"}
          </button>
        </div>

        {message && (
          <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {showAdd && (
          <form
            onSubmit={createItem}
            className="mt-4 grid gap-3 rounded-xl border border-[var(--line)] bg-[var(--panel-soft)] p-4 sm:grid-cols-2"
          >
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-[var(--muted)]">ชื่อสินค้า *</span>
              <input
                required
                className={field}
                value={draft.name}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, name: e.target.value }))
                }
                placeholder="เช่น กล้อง IP 5MP"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ราคาตั้งต้น (บาท) *
              </span>
              <input
                required
                type="number"
                min={0}
                step={1}
                className={field}
                value={draft.unitPrice}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, unitPrice: e.target.value }))
                }
                placeholder="0"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">หน่วย</span>
              <input
                className={field}
                value={draft.unit}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, unit: e.target.value }))
                }
                placeholder={currentMeta.defaultUnit}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-[var(--muted)]">
                สเปก / รายละเอียด
              </span>
              <input
                className={field}
                value={draft.description}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, description: e.target.value }))
                }
                placeholder="สเปกสั้น ๆ (แสดงในระบบจัดการ)"
              />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, active: e.target.checked }))
                }
              />
              แสดงในเมนูเลือกเครื่องคำนวณ (เปิดใช้งาน)
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={busyId === "new"}
                className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                {busyId === "new" ? "กำลังบันทึก..." : "บันทึกสินค้าใหม่"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 space-y-3">
          {visible.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              ยังไม่มีสินค้าในหมวดนี้ — กดเพิ่มสินค้าเพื่อให้แสดงในเมนูเลือก
            </p>
          ) : (
            visible.map((item) => {
              const editing = editingId === item._id;
              const busy = busyId === item._id;
              const priceValue =
                priceDrafts[item._id] ?? String(item.unitPrice);

              return (
                <article
                  key={item._id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--panel-soft)] p-4"
                >
                  {editing ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-sm sm:col-span-2">
                        <span className="mb-1 block text-[var(--muted)]">
                          ชื่อสินค้า
                        </span>
                        <input
                          className={field}
                          defaultValue={item.name}
                          id={`name-${item._id}`}
                        />
                      </label>
                      <label className="block text-sm">
                        <span className="mb-1 block text-[var(--muted)]">
                          ราคาตั้งต้น
                        </span>
                        <input
                          type="number"
                          min={0}
                          className={field}
                          defaultValue={item.unitPrice}
                          id={`price-${item._id}`}
                        />
                      </label>
                      <label className="block text-sm">
                        <span className="mb-1 block text-[var(--muted)]">
                          หน่วย
                        </span>
                        <input
                          className={field}
                          defaultValue={item.unit}
                          id={`unit-${item._id}`}
                        />
                      </label>
                      <label className="block text-sm sm:col-span-2">
                        <span className="mb-1 block text-[var(--muted)]">
                          สเปก / รายละเอียด
                        </span>
                        <input
                          className={field}
                          defaultValue={item.description}
                          id={`desc-${item._id}`}
                        />
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          defaultChecked={item.active}
                          id={`active-${item._id}`}
                        />
                        แสดงในเมนูเลือก
                      </label>
                      <div className="flex flex-wrap gap-2 sm:justify-end">
                        <button
                          type="button"
                          disabled={busy}
                          className="btn-primary rounded-lg px-3 py-1.5 text-sm font-semibold disabled:opacity-60"
                          onClick={() => {
                            const name = (
                              document.getElementById(
                                `name-${item._id}`,
                              ) as HTMLInputElement
                            )?.value;
                            const unitPrice = Number(
                              (
                                document.getElementById(
                                  `price-${item._id}`,
                                ) as HTMLInputElement
                              )?.value || 0,
                            );
                            const unit = (
                              document.getElementById(
                                `unit-${item._id}`,
                              ) as HTMLInputElement
                            )?.value;
                            const description = (
                              document.getElementById(
                                `desc-${item._id}`,
                              ) as HTMLInputElement
                            )?.value;
                            const active = (
                              document.getElementById(
                                `active-${item._id}`,
                              ) as HTMLInputElement
                            )?.checked;
                            void saveItem(item, {
                              name,
                              unitPrice,
                              unit,
                              description,
                              active,
                            });
                          }}
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm"
                          onClick={() => setEditingId(null)}
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--foreground)]">
                          {item.name}
                          {!item.active ? (
                            <span className="ml-2 text-xs text-[var(--muted)]">
                              (ซ่อนจากเมนูเลือก)
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--muted)]">
                          {item.description || "ไม่มีรายละเอียดสเปก"} · รหัส:{" "}
                          {item.itemKey}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            className="w-28 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5 text-sm"
                            value={priceValue}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [item._id]: e.target.value,
                              }))
                            }
                          />
                          <span className="text-xs text-[var(--muted)]">
                            ฿/{item.unit}
                          </span>
                          {priceDrafts[item._id] !== undefined &&
                            priceDrafts[item._id] !== String(item.unitPrice) && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => void saveQuickPrice(item)}
                                className="rounded-md bg-[var(--blue)] px-2 py-1 text-xs font-semibold text-white disabled:opacity-60"
                              >
                                บันทึกราคา
                              </button>
                            )}
                        </div>
                        <span className="hidden text-sm font-semibold text-[var(--blue)] sm:inline">
                          {formatThb(item.unitPrice)} ฿
                        </span>
                        <button
                          type="button"
                          className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--blue)]"
                          onClick={() => {
                            setEditingId(item._id);
                            setShowAdd(false);
                          }}
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600 disabled:opacity-60"
                          onClick={() => void removeItem(item)}
                        >
                          ลบ
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
