"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BoqEstimateSheet } from "@/components/admin/BoqEstimateSheet";
import { DocumentWorkflowSteps } from "@/components/admin/DocumentWorkflowSteps";
import {
  BOQ_SECTIONS,
  CATEGORY_LABELS,
  formatThb,
  type QuoteCatalogItem,
} from "@/lib/quote-calc";

type Step = "form" | "preview";

type Props = {
  catalog: QuoteCatalogItem[];
};

type DraftRow = {
  id: string;
  itemKey: string;
  category: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

type SectionPick = {
  itemKey: string;
  qty: string;
};

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function findCatalogItem(
  catalog: QuoteCatalogItem[],
  itemKey: string,
): QuoteCatalogItem | undefined {
  return catalog.find((item) => item.itemKey === itemKey && item.active);
}

export function BoqCalculator({ catalog }: Props) {
  const [picks, setPicks] = useState<Record<string, SectionPick>>(() =>
    Object.fromEntries(
      BOQ_SECTIONS.map((s) => [s.key, { itemKey: "", qty: "1" }]),
    ),
  );
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [laborCost, setLaborCost] = useState("");
  const [miscCost, setMiscCost] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [sheetAt, setSheetAt] = useState(() => new Date());
  const [step, setStep] = useState<Step>("form");

  const productsTotal = useMemo(
    () => rows.reduce((sum, row) => sum + row.quantity * row.unitPrice, 0),
    [rows],
  );
  const labor = Math.max(0, Number(laborCost) || 0);
  const misc = Math.max(0, Number(miscCost) || 0);
  const netTotal = productsTotal + labor + misc;

  function itemsForSection(sectionKey: string) {
    const section = BOQ_SECTIONS.find((s) => s.key === sectionKey);
    if (!section) return [];
    return catalog
      .filter(
        (item) =>
          item.active &&
          (section.categories as readonly string[]).includes(item.category),
      )
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }

  function getSectionPreview(sectionKey: string) {
    const pick = picks[sectionKey];
    if (!pick?.itemKey) return null;
    const item = findCatalogItem(catalog, pick.itemKey);
    if (!item) return null;
    const qty = Math.max(0, Number(pick.qty) || 0);
    return {
      item,
      qty,
      lineTotal: qty * item.unitPrice,
    };
  }

  function selectItem(sectionKey: string, itemKey: string) {
    setPicks((prev) => {
      const current = prev[sectionKey] || { itemKey: "", qty: "1" };
      return {
        ...prev,
        [sectionKey]: {
          itemKey,
          qty: current.qty && Number(current.qty) > 0 ? current.qty : "1",
        },
      };
    });
    setError("");
  }

  function addFromSection(sectionKey: string) {
    const pick = picks[sectionKey];
    const qty = Number(pick?.qty || 0);
    const item = findCatalogItem(catalog, pick?.itemKey || "");
    if (!item) {
      setError("กรุณาเลือกรายการจากเมนูเลือก");
      return;
    }
    if (qty <= 0) {
      setError("กรุณาระบุจำนวนหรือความยาวให้มากกว่า 0");
      return;
    }

    // Always pull latest preset unit price from catalog
    const presetPrice = Number(item.unitPrice) || 0;

    setError("");
    setRows((prev) => {
      const existing = prev.find((r) => r.itemKey === item.itemKey);
      if (existing) {
        return prev.map((r) =>
          r.itemKey === item.itemKey
            ? {
                ...r,
                quantity: r.quantity + qty,
                unitPrice: presetPrice,
                name: item.name,
                unit: item.unit,
                category: item.category,
              }
            : r,
        );
      }
      return [
        ...prev,
        {
          id: uid(),
          itemKey: item.itemKey,
          category: item.category,
          name: item.name,
          unit: item.unit,
          quantity: qty,
          unitPrice: presetPrice,
        },
      ];
    });

    setPicks((prev) => ({
      ...prev,
      [sectionKey]: { itemKey: item.itemKey, qty: "1" },
    }));
  }

  function updateRowQty(id: string, quantity: number) {
    setRows((prev) =>
      prev
        .map((row) => {
          if (row.id !== id) return row;
          const catalogItem = findCatalogItem(catalog, row.itemKey);
          return {
            ...row,
            quantity: Math.max(0, quantity),
            // Keep row price in sync with catalog preset
            unitPrice: catalogItem
              ? Number(catalogItem.unitPrice) || row.unitPrice
              : row.unitPrice,
          };
        })
        .filter((row) => row.quantity > 0),
    );
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((row) => row.id !== id));
  }

  function clearAll() {
    setRows([]);
    setLaborCost("");
    setMiscCost("");
    setMemo("");
    setError("");
    setCopied(false);
    setPicks(
      Object.fromEntries(
        BOQ_SECTIONS.map((s) => [s.key, { itemKey: "", qty: "1" }]),
      ),
    );
  }

  async function copySummary() {
    const lines = [
      "สรุปต้นทุน (ภายใน)",
      ...rows.map(
        (row) =>
          `- ${row.name} | ราคาตั้งต้น ${formatThb(row.unitPrice)} ฿/${row.unit} × ${row.quantity} = ${formatThb(row.quantity * row.unitPrice)} ฿`,
      ),
      labor > 0 ? `- ค่าแรง / ค่าติดตั้ง = ${formatThb(labor)} ฿` : "",
      misc > 0 ? `- ค่าใช้จ่ายเบ็ดเตล็ด = ${formatThb(misc)} ฿` : "",
      `รวมสินค้า (จากราคาตั้งต้น): ${formatThb(productsTotal)} ฿`,
      `ยอดสุทธิอ้างอิง: ${formatThb(netTotal)} ฿`,
      memo.trim() ? `หมายเหตุ: ${memo.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("คัดลอกไม่สำเร็จ — ลองเลือกข้อความในตารางแทน");
    }
  }

  function goToPreview() {
    if (rows.length === 0 && labor <= 0 && misc <= 0) {
      setError("กรุณาเพิ่มรายการก่อนดูตัวอย่างเอกสาร");
      return;
    }
    setError("");
    setSheetAt(new Date());
    setStep("preview");
    window.setTimeout(() => {
      document
        .getElementById("boq-preview")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function goBackToEdit() {
    setError("");
    setStep("form");
  }

  async function downloadEstimatePdf() {
    if (step !== "preview") {
      setError("กรุณาตรวจตัวอย่างเอกสารก่อน Export PDF");
      return;
    }
    if (rows.length === 0 && labor <= 0 && misc <= 0) {
      setError("กรุณาเพิ่มรายการก่อนสร้างใบประมาณราคา");
      return;
    }

    setError("");
    setPdfLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 50));

      const el = document.getElementById("boq-estimate-sheet");
      if (!el) throw new Error("ไม่พบเอกสารใบประมาณราคา");

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(img, "PNG", margin, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(img, "PNG", margin, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - margin * 2;
      }

      const stamp = new Date()
        .toISOString()
        .slice(0, 16)
        .replace("T", "-")
        .replace(":", "");
      pdf.save(`ใบประมาณราคา-JT-${stamp}.pdf`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "สร้างไฟล์ PDF ไม่สำเร็จ — ลองใหม่อีกครั้ง",
      );
    } finally {
      setPdfLoading(false);
    }
  }

  function handlePrint() {
    if (step !== "preview") {
      setError("กรุณาตรวจตัวอย่างเอกสารก่อนพิมพ์");
      return;
    }
    window.print();
  }

  const field =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm outline-none focus:border-[var(--blue)]";

  const canExport = rows.length > 0 || labor > 0 || misc > 0;

  if (step === "preview") {
    return (
      <div id="boq-preview" className="space-y-4">
        <div className="sticky top-0 z-20 space-y-3 rounded-xl border border-[var(--line)] bg-white/95 px-4 py-3 shadow-sm backdrop-blur print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--foreground)]">
                ใบประมาณราคา (เอกสารแยกจากใบเสนอราคา)
              </p>
              <p className="text-xs text-[var(--muted)]">
                ตรวจตัวอย่างก่อนพิมพ์หรือ Export PDF · ยอดสุทธิอ้างอิง{" "}
                <span className="font-semibold text-[var(--blue)]">
                  {formatThb(netTotal)} ฿
                </span>
              </p>
            </div>
            <DocumentWorkflowSteps step={step} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={goBackToEdit}
              className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              ← กลับไปแก้ไข
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-semibold"
            >
              พิมพ์
            </button>
            <button
              type="button"
              onClick={() => void downloadEstimatePdf()}
              disabled={!canExport || pdfLoading}
              className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {pdfLoading ? "กำลังสร้าง PDF..." : "Export PDF"}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--orange)]/30 bg-[var(--panel-soft)] px-4 py-3 text-sm text-[var(--muted)] print:hidden">
          นี่คือตัวอย่างใบประมาณราคาพร้อมพิมพ์ — ตรวจรายการให้ถูกต้อง แล้วเลือก
          <strong className="text-[var(--foreground)]"> กลับไปแก้ไข </strong>
          หรือ
          <strong className="text-[var(--foreground)]"> พิมพ์ / Export PDF</strong>
        </div>

        {error ? (
          <p className="text-sm text-red-600 print:hidden">{error}</p>
        ) : null}

        <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white shadow-sm">
          <BoqEstimateSheet
            lines={rows}
            labor={labor}
            misc={misc}
            productsTotal={productsTotal}
            netTotal={netTotal}
            memo={memo}
            createdAt={sheetAt}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--orange)]/25 bg-[var(--panel-soft)] px-4 py-3 print:hidden">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            ใบประมาณราคา (เอกสารแยกจากใบเสนอราคา)
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            กรอกรายการและราคาตั้งต้น แล้วกดดูตัวอย่างก่อนพิมพ์หรือ Export PDF
          </p>
        </div>
        <DocumentWorkflowSteps step={step} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3">
          <p className="text-sm text-[var(--muted)]">
            เลือกสินค้าจากเมนูเลือก ระบบจะดึง{" "}
            <span className="font-medium text-[var(--foreground)]">
              ราคาตั้งต้น
            </span>{" "}
            อัตโนมัติ — ต้องตรวจตัวอย่างเอกสารก่อนพิมพ์หรือ Export
          </p>
          <button
            type="button"
            onClick={goToPreview}
            disabled={!canExport}
            className="btn-primary shrink-0 rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50"
          >
            ดูตัวอย่างเอกสาร →
          </button>
        </div>

        {BOQ_SECTIONS.map((section) => {
          const options = itemsForSection(section.key);
          const pick = picks[section.key] || { itemKey: "", qty: "1" };
          const preview = getSectionPreview(section.key);

          return (
            <section
              key={section.key}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-sm sm:p-5"
            >
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                {section.label}
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">{section.hint}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-[1.5fr_0.7fr_auto]">
                <select
                  className={field}
                  value={pick.itemKey}
                  onChange={(e) => selectItem(section.key, e.target.value)}
                >
                  <option value="">— เลือกรายการ —</option>
                  {options.map((item) => (
                    <option key={item.itemKey} value={item.itemKey}>
                      {item.name} — {formatThb(item.unitPrice)} ฿/{item.unit}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  step={1}
                  placeholder={section.qtyLabel}
                  className={field}
                  value={pick.qty}
                  onChange={(e) =>
                    setPicks((prev) => ({
                      ...prev,
                      [section.key]: { ...pick, qty: e.target.value },
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFromSection(section.key);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => addFromSection(section.key)}
                  className="btn-secondary rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  เพิ่ม
                </button>
              </div>

              {preview ? (
                <div className="mt-3 rounded-xl border border-[var(--blue)]/20 bg-[var(--light-blue)]/40 px-3 py-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-[var(--foreground)]">
                        {preview.item.name}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        ราคาตั้งต้น{" "}
                        <span className="font-semibold text-[var(--blue)]">
                          {formatThb(preview.item.unitPrice)} ฿
                        </span>
                        /{preview.item.unit}
                        {preview.qty > 0
                          ? ` × ${preview.qty} ${preview.item.unit}`
                          : ""}
                      </p>
                    </div>
                    <p className="text-base font-bold text-[var(--blue)]">
                      {preview.qty > 0
                        ? `${formatThb(preview.lineTotal)} ฿`
                        : "—"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  เลือกรายการเพื่อดึงราคาตั้งต้นอัตโนมัติ
                </p>
              )}
            </section>
          );
        })}

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-semibold text-[var(--foreground)]">
            ค่าใช้จ่ายเพิ่มเติม (กรอกเอง)
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            ค่าใช้จ่ายนอกรายการในเมนูเลือก — ค่าแรงและบริการหลักเลือกจากหมวดด้านบนได้
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ค่าแรงเพิ่มเติม (กรอกเอง)
              </span>
              <input
                type="number"
                min={0}
                step={100}
                placeholder="เช่น 15000"
                className={field}
                value={laborCost}
                onChange={(e) => setLaborCost(e.target.value)}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-[var(--muted)]">
                ค่าใช้จ่ายเบ็ดเตล็ดอื่น ๆ
              </span>
              <input
                type="number"
                min={0}
                step={100}
                placeholder="เช่น ค่าเดินทาง / วัสดุสิ้นเปลือง"
                className={field}
                value={miscCost}
                onChange={(e) => setMiscCost(e.target.value)}
              />
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-[var(--muted)]">
                หมายเหตุภายใน (ไม่ส่งลูกค้า)
              </span>
              <textarea
                rows={2}
                placeholder="เช่น โครงการหมู่บ้าน A, ประมาณการเบื้องต้น"
                className={field}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </label>
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--orange)]">
                สรุปภายใน
              </p>
              <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
                ตารางสรุปต้นทุน
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                สินค้าใช้ราคาตั้งต้นจากรายการสินค้า × จำนวน
              </p>
            </div>
            {(rows.length > 0 || labor > 0 || misc > 0) && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs text-[var(--muted)] hover:text-red-600"
              >
                ล้างทั้งหมด
              </button>
            )}
          </div>

          <div className="mt-4 max-h-[460px] overflow-auto">
            {rows.length === 0 && labor <= 0 && misc <= 0 ? (
              <p className="text-sm text-[var(--muted)]">
                ยังไม่มีรายการ — เลือกสินค้า ใส่จำนวน แล้วกดเพิ่ม
              </p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[var(--panel)] text-[var(--muted)]">
                  <tr className="border-b border-[var(--line)]">
                    <th className="py-2 pr-2 font-medium">รายการ</th>
                    <th className="py-2 pr-2 font-medium">ราคา/หน่วย</th>
                    <th className="py-2 pr-2 font-medium">จำนวน</th>
                    <th className="py-2 text-right font-medium">รวม</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b border-[var(--line)]/70"
                    >
                      <td className="py-2 pr-2">
                        <p className="font-medium text-[var(--foreground)]">
                          {row.name}
                        </p>
                        <p className="text-[10px] text-[var(--muted)]">
                          {CATEGORY_LABELS[row.category] || row.category}
                        </p>
                      </td>
                      <td className="py-2 pr-2 whitespace-nowrap text-[var(--blue)]">
                        {formatThb(row.unitPrice)}
                        <span className="text-[var(--muted)]">
                          /{row.unit}
                        </span>
                      </td>
                      <td className="py-2 pr-2">
                        <input
                          type="number"
                          min={1}
                          className="w-16 rounded border border-[var(--line)] px-1 py-0.5"
                          value={row.quantity}
                          onChange={(e) =>
                            updateRowQty(row.id, Number(e.target.value || 0))
                          }
                        />
                      </td>
                      <td className="py-2 text-right font-semibold">
                        {formatThb(row.quantity * row.unitPrice)}
                      </td>
                      <td className="py-2 pl-1 text-right">
                        <button
                          type="button"
                          className="text-red-500"
                          onClick={() => removeRow(row.id)}
                        >
                          ×
                        </button>
                      </td>
                    </tr>
                  ))}
                  {labor > 0 && (
                    <tr className="border-b border-[var(--line)]/70">
                      <td className="py-2 pr-2 font-medium">
                        ค่าแรง / ค่าติดตั้ง
                      </td>
                      <td className="py-2 pr-2 text-[var(--muted)]">กรอกเอง</td>
                      <td className="py-2 pr-2 text-[var(--muted)]">1</td>
                      <td className="py-2 text-right font-semibold">
                        {formatThb(labor)}
                      </td>
                      <td />
                    </tr>
                  )}
                  {misc > 0 && (
                    <tr className="border-b border-[var(--line)]/70">
                      <td className="py-2 pr-2 font-medium">
                        ค่าใช้จ่ายเบ็ดเตล็ด
                      </td>
                      <td className="py-2 pr-2 text-[var(--muted)]">กรอกเอง</td>
                      <td className="py-2 pr-2 text-[var(--muted)]">1</td>
                      <td className="py-2 text-right font-semibold">
                        {formatThb(misc)}
                      </td>
                      <td />
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--line)] pt-4 text-sm">
            <div className="flex justify-between text-[var(--muted)]">
              <span>รวมสินค้า (ราคาตั้งต้น × จำนวน)</span>
              <span>{formatThb(productsTotal)} ฿</span>
            </div>
            <div className="flex justify-between text-[var(--muted)]">
              <span>ค่าแรง / ค่าติดตั้ง</span>
              <span>{formatThb(labor)} ฿</span>
            </div>
            <div className="flex justify-between text-[var(--muted)]">
              <span>ค่าใช้จ่ายเบ็ดเตล็ด</span>
              <span>{formatThb(misc)} ฿</span>
            </div>
            <div className="flex justify-between border-t border-[var(--line)] pt-2 text-lg font-bold text-[var(--blue)]">
              <span>ยอดสุทธิอ้างอิง</span>
              <span>{formatThb(netTotal)} ฿</span>
            </div>
            <p className="pt-1 text-xs text-[var(--muted)]">
              ใช้เป็นฐานอ้างอิงในใบประมาณราคา (ยังไม่รวมมาร์จิ้นและภาษีมูลค่าเพิ่ม
              จนกว่าจะออกเอกสารจริง)
            </p>
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={goToPreview}
              disabled={!canExport}
              className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              ดูตัวอย่างเอกสาร →
            </button>
            <button
              type="button"
              onClick={() => void copySummary()}
              disabled={!canExport}
              className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {copied ? "คัดลอกแล้ว" : "คัดลอกสรุปยอด"}
            </button>
          </div>
        </div>

        <p className="text-xs text-[var(--muted)]">
          เพิ่ม/แก้สินค้าและราคาตั้งต้นได้ที่{" "}
          <Link href="/admin/boq/products" className="text-[var(--blue)]">
            จัดการสินค้า
          </Link>
        </p>
      </aside>
      </div>
    </div>
  );
}
