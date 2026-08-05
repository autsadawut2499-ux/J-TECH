"use client";

import type { QuoteLine } from "@/lib/quote-calc";
import { bahtText, formatQuoteMoney } from "@/lib/thai-baht-text";

export type QuoteDocumentData = {
  quoteNumber: string;
  createdAt: string;
  validityDays: number;
  jobName?: string;
  customer: {
    name: string;
    company: string;
    phone: string;
    email: string;
    address: string;
    taxId?: string;
  };
  company: {
    name: string;
    address: string;
    taxId: string;
    phone: string;
    email: string;
  };
  lines: QuoteLine[];
  subtotal: number;
  vatPercent: number;
  vatAmount: number;
  grandTotal: number;
  withholdingTax?: number;
  amountDue?: number;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  footerNote: string;
  notes?: string;
  terms?: string;
};

const orange = "#e36b2c";
const orangeSoft = "#fff1e8";
const ink = "#2b2b2b";
const muted = "#5c5c56";

export function QuoteDocument({ data }: { data: QuoteDocumentData }) {
  const total = data.subtotal || data.grandTotal || 0;
  const withholding = Math.max(0, Number(data.withholdingTax) || 0);
  const amountDue =
    data.amountDue != null
      ? Number(data.amountDue)
      : Math.max(0, total - withholding);
  const words = bahtText(total);
  const dateText = new Date(data.createdAt).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const issuerName = data.company.name || "—";
  const customerName =
    data.customer.company || data.customer.name || "—";
  const jobName = data.jobName || data.customer.company || "";

  // pad rows so the table looks like a form sheet
  const minRows = 8;
  const rows = [...data.lines];
  while (rows.length < minRows) {
    rows.push({
      itemKey: `empty-${rows.length}`,
      category: "manual",
      name: "",
      unit: "",
      quantity: 0,
      unitPrice: 0,
      lineTotal: 0,
    });
  }

  return (
    <div
      id="quote-document"
      className="relative mx-auto w-full max-w-[820px] overflow-hidden bg-white text-[13px] shadow-sm"
      style={{
        color: ink,
        fontFamily: "var(--font-prompt), Tahoma, sans-serif",
      }}
    >
      {/* Decorative orange corner (logo accent — no title text) */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-[100px] w-[100px]"
        style={{
          background: orange,
          borderBottomLeftRadius: "100%",
        }}
        aria-hidden
      />

      <div className="relative px-8 pb-8 pt-6 sm:px-10">
        {/* Centered headline title */}
        <header className="mb-5 text-center">
          <h1
            className="text-[34px] font-bold leading-tight tracking-wide sm:text-[40px]"
            style={{ color: orange }}
          >
            ใบเสนอราคา
          </h1>
          <p
            className="mt-0.5 text-[15px] font-semibold tracking-[0.08em] sm:text-[16px]"
            style={{ color: muted }}
          >
            (Quotation)
          </p>
        </header>

        {/* Issuer + document meta under the title */}
        <div className="grid gap-3 text-[12px] leading-relaxed sm:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-1 pr-2">
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                ผู้ออกใบ:
              </span>{" "}
              {issuerName}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                ที่อยู่:
              </span>{" "}
              {data.company.address || "—"}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                เลขผู้เสียภาษี:
              </span>{" "}
              {data.company.taxId || "—"}
            </p>
          </div>
          <div className="space-y-1 sm:text-right">
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                โทร:
              </span>{" "}
              {data.company.phone || "—"}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                อีเมล:
              </span>{" "}
              {data.company.email || "—"}
            </p>
            {data.quoteNumber ? (
              <p className="text-[11px]" style={{ color: muted }}>
                เลขที่เอกสาร: {data.quoteNumber}
              </p>
            ) : null}
          </div>
        </div>

        {/* Client / date / job */}
        <div
          className="mt-5 grid gap-4 border-y py-4 sm:grid-cols-[1.3fr_0.9fr]"
          style={{ borderColor: orange }}
        >
          <div className="space-y-2 text-[12px]">
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                นามลูกค้า:
              </span>{" "}
              {customerName}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                ที่อยู่:
              </span>{" "}
              {data.customer.address || "—"}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                เลขประจำตัวผู้เสียภาษี:
              </span>{" "}
              {data.customer.taxId || "—"}
            </p>
          </div>
          <div
            className="space-y-3 border-t pt-3 text-[12px] sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0"
            style={{ borderColor: orange }}
          >
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                วันที่:
              </span>{" "}
              {dateText}
            </p>
            <p>
              <span className="font-semibold" style={{ color: orange }}>
                ชื่องาน:
              </span>{" "}
              {jobName || "—"}
            </p>
          </div>
        </div>

        {/* Items table */}
        <div className="mt-5 overflow-hidden rounded-sm border" style={{ borderColor: orange }}>
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr style={{ background: orange, color: "#fff" }}>
                <th className="w-14 px-2 py-2 text-center font-semibold">ลำดับ</th>
                <th className="px-2 py-2 text-left font-semibold">รายการ</th>
                <th className="w-20 px-2 py-2 text-center font-semibold">จำนวน</th>
                <th className="w-28 px-2 py-2 text-right font-semibold">ราคา</th>
                <th className="w-28 px-2 py-2 text-right font-semibold">ราคาสุทธิ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((line, index) => {
                const hasData = Boolean(line.name);
                return (
                  <tr key={`${line.itemKey}-${index}`}>
                    <td
                      className="border px-2 py-2 text-center align-top"
                      style={{ borderColor: orange }}
                    >
                      {hasData ? index + 1 : ""}
                    </td>
                    <td
                      className="border px-2 py-2 align-top"
                      style={{ borderColor: orange }}
                    >
                      {line.name}
                      {line.unit && hasData ? (
                        <span className="ml-1 text-[11px]" style={{ color: muted }}>
                          ({line.unit})
                        </span>
                      ) : null}
                    </td>
                    <td
                      className="border px-2 py-2 text-center align-top"
                      style={{ borderColor: orange }}
                    >
                      {hasData ? line.quantity : ""}
                    </td>
                    <td
                      className="border px-2 py-2 text-right align-top tabular-nums"
                      style={{ borderColor: orange }}
                    >
                      {hasData ? formatQuoteMoney(line.unitPrice) : ""}
                    </td>
                    <td
                      className="border px-2 py-2 text-right align-top tabular-nums"
                      style={{ borderColor: orange }}
                    >
                      {hasData ? formatQuoteMoney(line.lineTotal) : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-0 border border-t-0 text-[12px]" style={{ borderColor: orange }}>
          <div className="flex items-center justify-between px-3 py-2">
            <span className="font-semibold" style={{ color: orange }}>
              จำนวนเงินรวมทั้งสิ้น
            </span>
            <span className="tabular-nums font-semibold">
              {formatQuoteMoney(total)}
            </span>
          </div>
          <div
            className="flex flex-wrap items-stretch border-t"
            style={{ borderColor: orange }}
          >
            <div className="flex flex-1 items-center px-3 py-2 font-semibold" style={{ color: orange }}>
              จำนวนเงินรวมทั้งสิ้น
            </div>
            <div
              className="min-w-[220px] flex-1 px-3 py-2 text-right font-medium sm:max-w-[55%]"
              style={{ background: orangeSoft, color: orange }}
            >
              {words}
            </div>
          </div>
          <div
            className="flex items-center justify-between border-t px-3 py-2"
            style={{ borderColor: orange }}
          >
            <span className="font-semibold" style={{ color: orange }}>
              ภาษีถูกหัก ณ ที่จ่าย
            </span>
            <span className="tabular-nums">{formatQuoteMoney(withholding)}</span>
          </div>
          <div
            className="flex items-center justify-between border-t px-3 py-2"
            style={{ borderColor: orange }}
          >
            <span className="font-semibold" style={{ color: orange }}>
              จำนวนเงินที่ต้องชำระ
            </span>
            <span className="tabular-nums font-bold">
              {formatQuoteMoney(amountDue)}
            </span>
          </div>
        </div>

        {data.notes ? (
          <p className="mt-3 text-[11px]" style={{ color: muted }}>
            <span className="font-semibold" style={{ color: orange }}>
              หมายเหตุ:
            </span>{" "}
            {data.notes}
          </p>
        ) : null}

        {/* Signatures */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div
            className="rounded-xl border px-4 py-4 text-center"
            style={{ borderColor: orange }}
          >
            <p className="font-semibold" style={{ color: orange }}>
              ผู้อนุมัติราคา
            </p>
            <div className="mt-8 space-y-3 text-[12px]" style={{ color: muted }}>
              <div className="mx-auto h-px w-4/5 border-t border-dotted border-current" />
              <div className="mx-auto h-px w-4/5 border-t border-dotted border-current" />
              <div className="mx-auto h-px w-4/5 border-t border-dotted border-current" />
            </div>
            <p className="mt-5 text-[12px]">
              <span style={{ color: orange }}>วันที่</span>{" "}
              <span className="inline-block w-28 border-b border-dotted border-current" />
            </p>
          </div>

          <div className="px-4 py-4 text-center">
            <p className="font-semibold" style={{ color: orange }}>
              ขอแสดงความนับถือ
            </p>
            <div className="mt-8 space-y-3 text-[12px]" style={{ color: muted }}>
              <div className="mx-auto h-px w-4/5 border-t border-dotted border-current" />
              <div className="mx-auto h-px w-4/5 border-t border-dotted border-current" />
            </div>
            <p className="mt-3 text-[12px] font-medium">{issuerName}</p>
            <p className="mt-4 text-[12px]">
              <span style={{ color: orange }}>วันที่</span>{" "}
              <span className="inline-block w-28 border-b border-dotted border-current" />
            </p>
          </div>
        </div>

        {/* Payment footer */}
        <div
          className="mt-6 grid gap-2 border-t pt-3 text-[11px] sm:grid-cols-3"
          style={{ borderColor: orange, color: muted }}
        >
          <p>
            <span className="font-semibold" style={{ color: orange }}>
              การชำระเงิน:
            </span>{" "}
            ธนาคาร {data.bankName || "—"}
          </p>
          <p>
            <span className="font-semibold" style={{ color: orange }}>
              ชื่อบัญชี:
            </span>{" "}
            {data.bankAccountName || issuerName}
          </p>
          <p>
            <span className="font-semibold" style={{ color: orange }}>
              เลขบัญชี:
            </span>{" "}
            {data.bankAccountNumber || "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
