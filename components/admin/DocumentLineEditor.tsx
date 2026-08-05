"use client";

import { formatThb } from "@/lib/quote-calc";
import { formatQuoteMoney } from "@/lib/thai-baht-text";

export type EditableLine = {
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

type QuoteModeProps = {
  mode?: "quote";
  lines: EditableLine[];
  withholdingTax: number;
  onChange: (lines: EditableLine[]) => void;
  onWithholdingChange: (amount: number) => void;
  vatPercent?: never;
  onVatChange?: never;
};

type InvoiceModeProps = {
  mode: "invoice";
  lines: EditableLine[];
  vatPercent: number;
  onChange: (lines: EditableLine[]) => void;
  onVatChange: (vat: number) => void;
  withholdingTax?: never;
  onWithholdingChange?: never;
};

/** รองรับโหมดเดิมของใบเสร็จ (VAT) */
type LegacyInvoiceProps = {
  mode?: undefined;
  lines: EditableLine[];
  vatPercent: number;
  onChange: (lines: EditableLine[]) => void;
  onVatChange: (vat: number) => void;
  withholdingTax?: never;
  onWithholdingChange?: never;
};

type Props = QuoteModeProps | InvoiceModeProps | LegacyInvoiceProps;

export function DocumentLineEditor(props: Props) {
  const { lines, onChange } = props;
  const isQuoteMode =
    props.mode === "quote" ||
    ("withholdingTax" in props && typeof props.withholdingTax === "number");

  const subtotal = lines.reduce(
    (sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0),
    0,
  );

  const field =
    "w-full rounded-md border border-[var(--line)] bg-white px-2.5 py-2 text-sm outline-none focus:border-[var(--orange)]";

  function updateLine(index: number, patch: Partial<EditableLine>) {
    const next = [...lines];
    next[index] = { ...next[index], ...patch };
    onChange(next);
  }

  const headerClass = isQuoteMode
    ? "bg-[var(--orange)] text-white"
    : "bg-[var(--panel-soft)] text-[var(--muted)]";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            รายการสินค้า / บริการ
          </p>
          <p className="text-xs text-[var(--muted)]">
            {isQuoteMode
              ? "คอลัมน์ตามแบบฟอร์ม: ลำดับ · รายการ · จำนวน · ราคา · ราคาสุทธิ"
              : "เพิ่มรายการพร้อมคำนวณยอดและภาษีมูลค่าเพิ่ม"}
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg border border-[var(--orange)] px-3 py-1.5 text-sm font-medium text-[var(--orange)] hover:bg-orange-50"
          onClick={() =>
            onChange([
              ...lines,
              { name: "", unit: "จุด", quantity: 1, unitPrice: 0 },
            ])
          }
        >
          + เพิ่มรายการ
        </button>
      </div>

      <div
        className={`overflow-x-auto rounded-xl border ${
          isQuoteMode ? "border-[var(--orange)]/40" : "border-[var(--line)]"
        }`}
      >
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className={headerClass}>
            <tr>
              <th className="px-3 py-2.5 font-semibold">ลำดับ</th>
              <th className="px-3 py-2.5 font-semibold">รายการ</th>
              <th className="px-3 py-2.5 font-semibold">จำนวน</th>
              <th className="px-3 py-2.5 font-semibold">ราคา</th>
              <th className="px-3 py-2.5 text-right font-semibold">ราคาสุทธิ</th>
              <th className="px-3 py-2.5 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const lineTotal =
                (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
              return (
                <tr
                  key={index}
                  className={`border-t ${
                    isQuoteMode
                      ? "border-[var(--orange)]/30"
                      : "border-[var(--line)]"
                  }`}
                >
                  <td className="px-3 py-2 text-[var(--muted)]">{index + 1}</td>
                  <td className="px-3 py-2">
                    <input
                      className={field}
                      placeholder="รายการ / รุ่นสินค้า / บริการ"
                      value={line.name}
                      onChange={(e) =>
                        updateLine(index, { name: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className={field}
                      type="number"
                      min={0}
                      step={1}
                      value={line.quantity}
                      onChange={(e) =>
                        updateLine(index, {
                          quantity: Number(e.target.value || 0),
                        })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className={field}
                      type="number"
                      min={0}
                      step={100}
                      value={line.unitPrice}
                      onChange={(e) =>
                        updateLine(index, {
                          unitPrice: Number(e.target.value || 0),
                        })
                      }
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums">
                    {isQuoteMode
                      ? formatQuoteMoney(lineTotal)
                      : `${formatThb(lineTotal)} บาท`}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      className="rounded-md border border-red-300 px-2 py-1 text-xs text-red-600 disabled:opacity-40"
                      disabled={lines.length <= 1}
                      onClick={() =>
                        onChange(lines.filter((_, i) => i !== index))
                      }
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isQuoteMode ? (
        <div className="ml-auto max-w-sm space-y-2 rounded-xl border border-[var(--orange)]/30 bg-orange-50/40 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">จำนวนเงินรวมทั้งสิ้น</span>
            <span className="tabular-nums font-semibold">
              {formatQuoteMoney(subtotal)}
            </span>
          </div>
          <label className="flex items-center justify-between gap-3">
            <span className="text-[var(--muted)]">ภาษีถูกหัก ณ ที่จ่าย</span>
            <input
              type="number"
              min={0}
              step={1}
              value={props.withholdingTax}
              onChange={(e) =>
                props.onWithholdingChange?.(Number(e.target.value || 0))
              }
              className="w-28 rounded-md border border-[var(--line)] bg-white px-2 py-1.5 text-right outline-none focus:border-[var(--orange)]"
            />
          </label>
          <div className="flex justify-between border-t border-[var(--orange)]/30 pt-2 text-base font-bold text-[var(--orange)]">
            <span>จำนวนเงินที่ต้องชำระ</span>
            <span className="tabular-nums">
              {formatQuoteMoney(
                Math.max(0, subtotal - (props.withholdingTax || 0)),
              )}
            </span>
          </div>
        </div>
      ) : (
        <div className="ml-auto max-w-xs space-y-1.5 text-sm">
          <label className="flex items-center justify-between gap-3">
            <span className="text-[var(--muted)]">ภาษีมูลค่าเพิ่ม (%)</span>
            <input
              type="number"
              min={0}
              step={0.01}
              value={props.vatPercent}
              onChange={(e) =>
                props.onVatChange?.(Number(e.target.value || 0))
              }
              className="w-24 rounded-md border border-[var(--line)] px-2 py-1 text-right"
            />
          </label>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">ยอดรวม</span>
            <span>{formatThb(subtotal)} บาท</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">ภาษีมูลค่าเพิ่ม</span>
            <span>
              {formatThb(Math.round((subtotal * props.vatPercent) / 100))} บาท
            </span>
          </div>
          <div className="flex justify-between border-t border-[var(--line)] pt-1.5 font-bold text-[var(--blue)]">
            <span>รวมสุทธิ</span>
            <span>
              {formatThb(
                subtotal + Math.round((subtotal * props.vatPercent) / 100),
              )}{" "}
              บาท
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
