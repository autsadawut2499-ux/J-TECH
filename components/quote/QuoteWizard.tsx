"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  CATEGORY_LABELS,
  buildQuoteTotals,
  formatThb,
  type QuoteCatalogItem,
  type QuoteSelectionMap,
} from "@/lib/quote-calc";
import type { QuoteSettingsData } from "@/lib/quote-data";
import { normalizeLineUrl } from "@/lib/site-contact";
import {
  QuoteDocument,
  type QuoteDocumentData,
} from "@/components/quote/QuoteDocument";

const STEPS = [
  { id: "package", label: "แพ็กเกจ", categories: ["package"] },
  { id: "camera", label: "กล้องเพิ่ม", categories: ["camera"] },
  { id: "barrier", label: "ไม้กั้น", categories: ["barrier"] },
  { id: "addon", label: "บริการเสริม", categories: ["addon", "labor"] },
  { id: "details", label: "ข้อมูลติดต่อ", categories: [] },
  { id: "result", label: "ใบเสนอราคา", categories: [] },
] as const;

type Props = {
  items: QuoteCatalogItem[];
  settings: QuoteSettingsData;
};

export function QuoteWizard({ items, settings }: Props) {
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState<QuoteSelectionMap>(() => {
    const initial: QuoteSelectionMap = {};
    for (const item of items) {
      if (item.defaultQty > 0) initial[item.itemKey] = item.defaultQty;
    }
    return initial;
  });
  const [customer, setCustomer] = useState({
    name: "",
    company: "",
    phone: "",
    email: "",
    address: "",
  });
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [documentData, setDocumentData] = useState<QuoteDocumentData | null>(
    null,
  );
  const printRef = useRef<HTMLDivElement>(null);

  const totals = useMemo(
    () => buildQuoteTotals(items, selections, settings.vatPercent),
    [items, selections, settings.vatPercent],
  );

  const current = STEPS[step];

  function setQty(itemKey: string, qty: number, item: QuoteCatalogItem) {
    setSelections((prev) => {
      const next = { ...prev };
      if (item.selection === "single") {
        for (const other of items) {
          if (
            other.category === item.category &&
            other.selection === "single"
          ) {
            delete next[other.itemKey];
          }
        }
        if (qty > 0) next[itemKey] = 1;
        else delete next[itemKey];
        return next;
      }

      const clamped = Math.min(item.maxQty, Math.max(0, qty));
      if (clamped <= 0) delete next[itemKey];
      else next[itemKey] = clamped;
      return next;
    });
  }

  function toggleMulti(item: QuoteCatalogItem) {
    const currentQty = selections[item.itemKey] || 0;
    if (currentQty > 0) setQty(item.itemKey, 0, item);
    else setQty(item.itemKey, Math.max(1, item.defaultQty || 1), item);
  }

  async function generateQuote(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer, selections, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างใบเสนอราคาไม่สำเร็จ");

      setDocumentData({
        quoteNumber: data.quoteNumber,
        createdAt: data.createdAt || new Date().toISOString(),
        validityDays: data.validityDays ?? settings.validityDays,
        customer: data.customer,
        lines: data.lines,
        subtotal: data.subtotal,
        vatPercent: data.vatPercent,
        vatAmount: data.vatAmount,
        grandTotal: data.grandTotal,
        footerNote: data.footerNote || settings.footerNote,
        jobName: customer.company || "",
        withholdingTax: 0,
        amountDue: data.grandTotal,
        bankName: settings.bankName || "",
        bankAccountName: settings.bankAccountName || settings.companyName,
        bankAccountNumber: settings.bankAccountNumber || "",
        company: {
          name: settings.issuerName || settings.companyName,
          address: settings.companyAddress,
          taxId: settings.companyTaxId,
          phone: settings.companyPhone,
          email: settings.companyEmail,
        },
        notes,
      });
      setStep(STEPS.length - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  async function handleDownloadPdf() {
    const el = document.getElementById("quote-document");
    if (!el) return;
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: "#fffefb",
      useCORS: true,
    });
    const img = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth - 16;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 8;

    pdf.addImage(img, "PNG", 8, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 16;
    while (heightLeft > 0) {
      position = heightLeft - imgHeight + 8;
      pdf.addPage();
      pdf.addImage(img, "PNG", 8, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 16;
    }
    pdf.save(`${documentData?.quoteNumber || "quotation"}.pdf`);
  }

  function handleLineShare() {
    if (!documentData) return;
    const text = [
      `ใบเสนอราคา ${documentData.quoteNumber}`,
      `${documentData.customer.name} · ${documentData.customer.phone}`,
      `ยอดรวมสุทธิ ${formatThb(documentData.grandTotal)} บาท`,
      documentData.lines
        .slice(0, 6)
        .map((l) => `- ${l.name} x${l.quantity}`)
        .join("\n"),
    ].join("\n");

    const lineUrl = normalizeLineUrl(settings.lineOfficialUrl || "");
    if (lineUrl) {
      window.open(lineUrl, "_blank", "noopener,noreferrer");
      void navigator.clipboard?.writeText(text);
      alert("เปิด LINE แล้ว และคัดลอกสรุปใบเสนอราคาไว้ในคลิปบอร์ดแล้ว");
      return;
    }
    window.open(
      `https://line.me/R/share?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  function handleEmail() {
    if (!documentData) return;
    const subject = `ใบเสนอราคา ${documentData.quoteNumber} - JT Absolute`;
    const body = [
      `เรียนคุณ ${documentData.customer.name}`,
      "",
      `ใบเสนอราคาเลขที่ ${documentData.quoteNumber}`,
      `ยอดรวมก่อน VAT: ${formatThb(documentData.subtotal)} บาท`,
      `VAT ${documentData.vatPercent}%: ${formatThb(documentData.vatAmount)} บาท`,
      `ยอดรวมสุทธิ: ${formatThb(documentData.grandTotal)} บาท`,
      "",
      "รายการ:",
      ...documentData.lines.map(
        (l) =>
          `- ${l.name} x${l.quantity} ${l.unit} = ${formatThb(l.lineTotal)} บาท`,
      ),
      "",
      settings.footerNote,
    ].join("\n");

    const to = documentData.customer.email || settings.companyEmail || "";
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const stepItems = items.filter((item) =>
    (current.categories as readonly string[]).includes(item.category),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <ol className="mb-8 flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                disabled={i === STEPS.length - 1 && !documentData}
                onClick={() => {
                  if (i === STEPS.length - 1 && !documentData) return;
                  if (i < STEPS.length - 1 || documentData) setStep(i);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  i === step
                    ? "bg-[var(--blue)] text-white"
                    : i < step || (documentData && i === STEPS.length - 1)
                      ? "bg-[var(--light-blue)] text-[var(--blue)]"
                      : "bg-[var(--panel)] text-[var(--muted)] ring-1 ring-[var(--line)]"
                }`}
              >
                {i + 1}. {s.label}
              </button>
            </li>
          ))}
        </ol>

        {step < 4 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              {current.label}
            </h2>
            <p className="text-sm text-[var(--muted)]">
              {current.id === "package"
                ? "เลือกแพ็กเกจสำเร็จรูป 1 ชุด (หรือข้ามไปกำหนดกล้องเองในขั้นถัดไป)"
                : current.id === "camera"
                  ? "ระบุจำนวนกล้องหรืออุปกรณ์เพิ่มเติมตามความต้องการ"
                  : current.id === "barrier"
                    ? "เพิ่มไม้กั้นรถยนต์และอุปกรณ์ที่เกี่ยวข้อง"
                    : "เลือกบริการเสริมและค่าแรงพิเศษ (ถ้ามี)"}
            </p>

            <div className="space-y-3">
              {stepItems.length === 0 && (
                <p className="rounded-xl border border-dashed border-[var(--line)] p-6 text-sm text-[var(--muted)]">
                  ยังไม่มีรายการในหมวดนี้ — เพิ่มได้จาก Admin
                </p>
              )}
              {stepItems.map((item) => {
                const qty = selections[item.itemKey] || 0;
                const selected = qty > 0;
                return (
                  <div
                    key={item.itemKey}
                    className={`rounded-xl border bg-[var(--panel)] p-4 shadow-sm transition ${
                      selected
                        ? "border-[var(--orange)] ring-1 ring-[var(--orange)]/30"
                        : "border-[var(--line)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        {item.selection === "single" ? (
                          <label className="flex cursor-pointer items-start gap-3">
                            <input
                              type="radio"
                              name={`cat-${item.category}`}
                              checked={selected}
                              onChange={() => setQty(item.itemKey, 1, item)}
                              className="mt-1"
                            />
                            <span>
                              <span className="block font-semibold">
                                {item.name}
                              </span>
                              <span className="mt-1 block text-sm text-[var(--muted)]">
                                {item.description}
                              </span>
                            </span>
                          </label>
                        ) : item.selection === "multi" && !item.allowQuantity ? (
                          <label className="flex cursor-pointer items-start gap-3">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleMulti(item)}
                              className="mt-1"
                            />
                            <span>
                              <span className="block font-semibold">
                                {item.name}
                              </span>
                              <span className="mt-1 block text-sm text-[var(--muted)]">
                                {item.description}
                              </span>
                            </span>
                          </label>
                        ) : (
                          <div>
                            <p className="font-semibold">{item.name}</p>
                            <p className="mt-1 text-sm text-[var(--muted)]">
                              {item.description}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[var(--blue)]">
                          {formatThb(item.unitPrice)}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          บาท / {item.unit}
                        </p>
                      </div>
                    </div>

                    {(item.selection === "qty" ||
                      (item.selection === "multi" && item.allowQuantity)) && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {item.selection === "multi" && (
                          <label className="inline-flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleMulti(item)}
                            />
                            เลือก
                          </label>
                        )}
                        <div className="inline-flex items-center rounded-lg border border-[var(--line)]">
                          <button
                            type="button"
                            className="px-3 py-1.5 text-[var(--blue)]"
                            onClick={() =>
                              setQty(item.itemKey, qty - item.step, item)
                            }
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={item.maxQty}
                            step={item.step}
                            value={qty}
                            onChange={(e) =>
                              setQty(
                                item.itemKey,
                                Number(e.target.value || 0),
                                item,
                              )
                            }
                            className="w-16 border-x border-[var(--line)] bg-transparent py-1.5 text-center text-sm outline-none"
                          />
                          <button
                            type="button"
                            className="px-3 py-1.5 text-[var(--blue)]"
                            onClick={() =>
                              setQty(item.itemKey, qty + item.step, item)
                            }
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs text-[var(--muted)]">
                          {item.unit}
                        </span>
                        {selected ? (
                          <span className="text-sm font-medium text-[var(--orange)]">
                            รวม {formatThb(qty * item.unitPrice)} บาท
                          </span>
                        ) : null}
                      </div>
                    )}

                    {item.selection === "single" && selected ? (
                      <button
                        type="button"
                        className="mt-3 text-xs text-[var(--muted)] underline"
                        onClick={() => setQty(item.itemKey, 0, item)}
                      >
                        ยกเลิกการเลือกแพ็กเกจนี้
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-between gap-3 pt-4">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium disabled:opacity-40"
              >
                ย้อนกลับ
              </button>
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold"
              >
                ถัดไป
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={generateQuote} className="space-y-4">
            <h2 className="text-xl font-bold">ข้อมูลติดต่อ / บริษัท</h2>
            <p className="text-sm text-[var(--muted)]">
              กรอกข้อมูลเพื่อสร้างใบเสนอราคาอย่างเป็นทางการ
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm sm:col-span-1">
                <span className="mb-1 block text-[var(--muted)]">ชื่อผู้ติดต่อ *</span>
                <input
                  required
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">เบอร์โทร *</span>
                <input
                  required
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, phone: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-[var(--muted)]">ชื่อบริษัท / โครงการ</span>
                <input
                  value={customer.company}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, company: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">อีเมล</span>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">ที่อยู่ติดตั้ง</span>
                <input
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, address: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-[var(--muted)]">หมายเหตุเพิ่มเติม</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]"
                />
              </label>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {totals.lines.length === 0 && (
              <p className="text-sm text-[var(--orange)]">
                ยังไม่มีรายการในใบเสนอราคา — ย้อนกลับไปเลือกแพ็กเกจหรืออุปกรณ์
              </p>
            )}

            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium"
              >
                ย้อนกลับ
              </button>
              <button
                type="submit"
                disabled={loading || totals.lines.length === 0}
                className="btn-primary rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {loading ? "กำลังสร้าง..." : "สร้างใบเสนอราคา"}
              </button>
            </div>
          </form>
        )}

        {step === 5 && documentData && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div>
                <h2 className="text-xl font-bold">ใบเสนอราคาของคุณ</h2>
                <p className="text-sm text-[var(--muted)]">
                  พิมพ์ ดาวน์โหลด PDF หรือส่งต่อทาง LINE / อีเมลได้ทันที
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-medium"
                >
                  พิมพ์
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="btn-secondary rounded-lg px-3 py-2 text-sm font-semibold"
                >
                  ดาวน์โหลด PDF
                </button>
                <button
                  type="button"
                  onClick={handleLineShare}
                  className="rounded-lg bg-[#06C755] px-3 py-2 text-sm font-semibold text-white"
                >
                  ส่ง LINE
                </button>
                <button
                  type="button"
                  onClick={handleEmail}
                  className="btn-primary rounded-lg px-3 py-2 text-sm font-semibold"
                >
                  ส่งอีเมล
                </button>
              </div>
            </div>

            <div ref={printRef}>
              <QuoteDocument data={documentData} />
            </div>

            <div className="flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={() => {
                  setDocumentData(null);
                  setStep(0);
                }}
                className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm"
              >
                สร้างใบเสนอราคาใหม่
              </button>
              <Link
                href="/#contact"
                className="text-sm font-medium text-[var(--blue)]"
              >
                ติดต่อทีมงานเพื่อยืนยันราคา →
              </Link>
            </div>
          </div>
        )}
      </div>

      <aside className="h-fit rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 shadow-sm lg:sticky lg:top-6 print:hidden">
        <p className="text-sm font-semibold text-[var(--orange)]">สรุปราคาเรียลไทม์</p>
        <div className="mt-4 max-h-64 space-y-2 overflow-y-auto text-sm">
          {totals.lines.length === 0 && (
            <p className="text-[var(--muted)]">ยังไม่ได้เลือกรายการ</p>
          )}
          {totals.lines.map((line) => (
            <div key={line.itemKey} className="flex justify-between gap-2">
              <span className="text-[var(--muted)]">
                <span className="block text-[10px] uppercase tracking-wide text-[var(--orange)]">
                  {CATEGORY_LABELS[line.category] || line.category}
                </span>
                {line.name} × {line.quantity}
              </span>
              <span className="shrink-0 font-medium">
                {formatThb(line.lineTotal)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5 border-t border-[var(--line)] pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">ยอดรวม</span>
            <span>{formatThb(totals.subtotal)} บาท</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">VAT {totals.vatPercent}%</span>
            <span>{formatThb(totals.vatAmount)} บาท</span>
          </div>
          <div className="flex justify-between text-base font-bold text-[var(--blue)]">
            <span>รวมสุทธิ</span>
            <span>{formatThb(totals.grandTotal)} บาท</span>
          </div>
        </div>
      </aside>

    </div>
  );
}
