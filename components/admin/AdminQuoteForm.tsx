"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DocumentLineEditor,
  type EditableLine,
} from "@/components/admin/DocumentLineEditor";
import { DocumentWorkflowSteps } from "@/components/admin/DocumentWorkflowSteps";
import {
  QuoteDocument,
  type QuoteDocumentData,
} from "@/components/quote/QuoteDocument";
import { makeQuoteNumber } from "@/lib/quote-calc";
import type { QuoteSettingsData } from "@/lib/quote-data";
import { formatQuoteMoney } from "@/lib/thai-baht-text";
import { downloadQuotePdf, printQuoteDocument } from "@/lib/quote-export";

type Props = {
  settings: QuoteSettingsData;
};

type Step = "form" | "preview";

function todayInputValue() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function AdminQuoteForm({ settings }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("form");
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [savedQuoteNumber, setSavedQuoteNumber] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const email = "";
  const [customerTaxId, setCustomerTaxId] = useState("");
  const [jobName, setJobName] = useState("");
  const [quoteDate, setQuoteDate] = useState(todayInputValue());
  const [notes, setNotes] = useState("");
  const [withholdingTax, setWithholdingTax] = useState(0);
  const [lines, setLines] = useState<EditableLine[]>([
    { name: "กล้องวงจรปิด IP Camera", unit: "จุด", quantity: 8, unitPrice: 2500 },
    { name: "ค่าติดตั้งและเดินสาย", unit: "งาน", quantity: 1, unitPrice: 8000 },
  ]);

  const field =
    "w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--orange)]";

  const previewNumber = useMemo(
    () => savedQuoteNumber || makeQuoteNumber(settings.quotePrefix || "JTQ"),
    [savedQuoteNumber, settings.quotePrefix],
  );

  const documentData: QuoteDocumentData = useMemo(() => {
    const preparedLines = lines
      .filter((line) => line.name.trim())
      .map((line, index) => {
        const quantity = Math.max(0, Number(line.quantity) || 0);
        const unitPrice = Math.max(0, Number(line.unitPrice) || 0);
        return {
          itemKey: `manual-${index}`,
          category: "manual",
          name: line.name.trim(),
          unit: line.unit || "",
          quantity,
          unitPrice,
          lineTotal: quantity * unitPrice,
        };
      });

    const subtotal = preparedLines.reduce((sum, line) => sum + line.lineTotal, 0);
    const withholding = Math.max(0, Number(withholdingTax) || 0);
    const amountDue = Math.max(0, subtotal - withholding);
    const issuerName =
      settings.issuerName?.trim() || settings.companyName || "JT Absolute";

    return {
      quoteNumber: previewNumber,
      createdAt: quoteDate
        ? new Date(`${quoteDate}T09:00:00`).toISOString()
        : new Date().toISOString(),
      validityDays: settings.validityDays ?? 30,
      jobName: jobName || company,
      customer: {
        name: customerName || "—",
        company,
        phone,
        email,
        address,
        taxId: customerTaxId,
      },
      company: {
        name: issuerName,
        address: settings.companyAddress,
        taxId: settings.companyTaxId,
        phone: settings.companyPhone,
        email: settings.companyEmail,
      },
      lines: preparedLines,
      subtotal,
      vatPercent: 0,
      vatAmount: 0,
      grandTotal: subtotal,
      withholdingTax: withholding,
      amountDue,
      bankName: settings.bankName || "",
      bankAccountName: settings.bankAccountName || issuerName,
      bankAccountNumber: settings.bankAccountNumber || "",
      footerNote: settings.footerNote || "",
      notes,
    };
  }, [
    address,
    company,
    customerName,
    customerTaxId,
    email,
    jobName,
    lines,
    notes,
    phone,
    previewNumber,
    quoteDate,
    settings,
    withholdingTax,
  ]);

  function validate(): string | null {
    if (!customerName.trim() && !company.trim()) {
      return "กรุณากรอกนามลูกค้าหรือชื่อบริษัท";
    }
    if (!documentData.lines.length) return "ต้องมีรายการอย่างน้อย 1 รายการ";
    return null;
  }

  function goToPreview() {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep("preview");
    window.setTimeout(() => {
      document
        .getElementById("quote-preview")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }

  function goBackToEdit() {
    setError("");
    setStep("form");
  }

  async function handleSave() {
    if (step !== "preview") {
      setError("กรุณาตรวจตัวอย่างเอกสารก่อนบันทึก");
      return;
    }
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin-quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName || company,
          company,
          phone,
          email,
          address,
          customerTaxId,
          jobName: jobName || company,
          notes,
          quoteDate,
          withholdingTax,
          lines,
          status: "new",
          source: "admin",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setSavedQuoteNumber(data.quoteNumber);
      setSavedId(String(data._id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  async function handleExportPdf() {
    if (step !== "preview") {
      setError("กรุณาตรวจตัวอย่างเอกสารก่อน Export PDF");
      return;
    }
    setExporting(true);
    setError("");
    try {
      await downloadQuotePdf(documentData.quoteNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ส่งออก PDF ไม่สำเร็จ");
    } finally {
      setExporting(false);
    }
  }

  function handlePrint() {
    if (step !== "preview") {
      setError("กรุณาตรวจตัวอย่างเอกสารก่อนพิมพ์");
      return;
    }
    printQuoteDocument();
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-1 space-y-3 rounded-xl border border-[var(--orange)]/25 bg-white/95 px-4 py-3 shadow-sm backdrop-blur print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              ใบเสนอราคาตามแบบฟอร์มบริษัท
            </p>
            <p className="text-xs text-[var(--muted)]">
              รวมทั้งสิ้น{" "}
              <span className="font-semibold text-[var(--orange)]">
                {formatQuoteMoney(documentData.subtotal)}
              </span>
              {" · "}ต้องตรวจตัวอย่างก่อนพิมพ์ / บันทึก
            </p>
          </div>
          <DocumentWorkflowSteps step={step} />
        </div>

        {step === "form" ? (
          <button
            type="button"
            onClick={goToPreview}
            className="rounded-lg bg-[var(--orange)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            ดูตัวอย่างเอกสาร →
          </button>
        ) : (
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
              disabled={exporting}
              onClick={() => void handleExportPdf()}
              className="rounded-lg border border-[var(--orange)] px-4 py-2 text-sm font-semibold text-[var(--orange)] disabled:opacity-60"
            >
              {exporting ? "กำลังส่งออก..." : "Export PDF"}
            </button>
            <button
              type="button"
              disabled={loading || Boolean(savedQuoteNumber)}
              onClick={() => void handleSave()}
              className="rounded-lg bg-[var(--orange)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading
                ? "กำลังบันทึก..."
                : savedQuoteNumber
                  ? "บันทึกแล้ว"
                  : "บันทึกใบเสนอราคา"}
            </button>
          </div>
        )}
      </div>

      {savedQuoteNumber ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 print:hidden">
          บันทึกแล้วเลขที่ <strong>{savedQuoteNumber}</strong>
          {savedId ? (
            <>
              {" — "}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => router.push(`/admin/quotes/${savedId}`)}
              >
                เปิดเอกสารที่บันทึก
              </button>
            </>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-red-600 print:hidden">{error}</p>
      ) : null}

      {step === "form" ? (
        <>
          <section className="rounded-xl border border-[var(--orange)]/25 bg-white p-5 shadow-sm print:hidden">
            <h2 className="text-lg font-semibold text-[var(--orange)]">
              ข้อมูลลูกค้า / งาน
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              ตรงกับหัวเอกสาร: นามลูกค้า ที่อยู่ เลขผู้เสียภาษี วันที่ ชื่องาน
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">นามลูกค้า *</span>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="ชื่อผู้ติดต่อ / ชื่อบริษัท"
                  className={field}
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">ชื่องาน</span>
                <input
                  value={jobName}
                  onChange={(e) => setJobName(e.target.value)}
                  placeholder="ชื่องาน / โครงการ"
                  className={field}
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-[var(--muted)]">ที่อยู่ลูกค้า</span>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={field}
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">
                  เลขประจำตัวผู้เสียภาษีลูกค้า
                </span>
                <input
                  value={customerTaxId}
                  onChange={(e) => setCustomerTaxId(e.target.value)}
                  className={field}
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">วันที่</span>
                <input
                  type="date"
                  value={quoteDate}
                  onChange={(e) => setQuoteDate(e.target.value)}
                  className={field}
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">เบอร์โทร</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={field}
                />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-[var(--muted)]">
                  บริษัท / โครงการ (เสริม)
                </span>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className={field}
                />
              </label>
              <label className="text-sm sm:col-span-2">
                <span className="mb-1 block text-[var(--muted)]">หมายเหตุ</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={field}
                />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-[var(--orange)]/25 bg-white p-5 shadow-sm print:hidden">
            <DocumentLineEditor
              mode="quote"
              lines={lines}
              withholdingTax={withholdingTax}
              onChange={setLines}
              onWithholdingChange={setWithholdingTax}
            />
          </section>

          <div className="rounded-xl border border-dashed border-[var(--orange)]/50 bg-orange-50/40 px-4 py-4 print:hidden">
            <p className="mb-3 text-sm text-[var(--muted)]">
              ข้อมูลผู้ออกใบ / ธนาคาร ดึงจาก{" "}
              <button
                type="button"
                className="font-semibold text-[var(--orange)] underline"
                onClick={() => router.push("/admin/quote-settings")}
              >
                ตั้งค่าใบเสนอราคา
              </button>
              {" — "}ขั้นตอนถัดไปต้องตรวจตัวอย่างก่อนพิมพ์หรือบันทึก
            </p>
            <button
              type="button"
              onClick={goToPreview}
              className="rounded-lg bg-[var(--orange)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              ดูตัวอย่างเอกสาร →
            </button>
          </div>
        </>
      ) : (
        <section id="quote-preview" className="space-y-4">
          <div className="rounded-xl border border-[var(--orange)]/30 bg-orange-50/50 px-4 py-3 text-sm text-[var(--muted)] print:hidden">
            ตัวอย่างใบเสนอราคาตามแบบฟอร์ม — ตรวจแล้วเลือก{" "}
            <strong className="text-[var(--foreground)]">กลับไปแก้ไข</strong> หรือ{" "}
            <strong className="text-[var(--foreground)]">
              พิมพ์ / Export PDF / บันทึก
            </strong>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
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
              disabled={exporting}
              onClick={() => void handleExportPdf()}
              className="rounded-lg border border-[var(--orange)] px-4 py-2 text-sm font-semibold text-[var(--orange)] disabled:opacity-60"
            >
              {exporting ? "กำลังส่งออก..." : "Export PDF"}
            </button>
            <button
              type="button"
              disabled={loading || Boolean(savedQuoteNumber)}
              onClick={() => void handleSave()}
              className="rounded-lg bg-[var(--orange)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading
                ? "กำลังบันทึก..."
                : savedQuoteNumber
                  ? "บันทึกแล้ว"
                  : "บันทึกใบเสนอราคา"}
            </button>
          </div>

          <QuoteDocument data={documentData} />
        </section>
      )}
    </div>
  );
}
