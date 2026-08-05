import { CATEGORY_LABELS, formatThb } from "@/lib/quote-calc";

export type EstimateLine = {
  name: string;
  category: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

type Props = {
  lines: EstimateLine[];
  labor: number;
  misc: number;
  productsTotal: number;
  netTotal: number;
  memo: string;
  createdAt: Date;
};

export function BoqEstimateSheet({
  lines,
  labor,
  misc,
  productsTotal,
  netTotal,
  memo,
  createdAt,
}: Props) {
  const dateText = createdAt.toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div
      id="boq-estimate-sheet"
      className="w-[794px] bg-white p-10 text-[var(--foreground)]"
      style={{ fontFamily: "var(--font-prompt), Tahoma, sans-serif" }}
    >
      <div className="border-b border-[#d6d6d0] pb-4">
        <p className="text-xs font-semibold tracking-wide text-[#e36b2c]">
          เอกสารภายใน · ไม่ใช่ใบเสนอราคาลูกค้า
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#1f4b99]">
          ใบประมาณราคา
        </h1>
        <p className="mt-1 text-sm text-[#5c5c56]">
          บริษัท เจที แอบโซลูท จำกัด (JT Absolute)
        </p>
        <p className="mt-2 text-xs text-[#5c5c56]">วันที่จัดทำ: {dateText}</p>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-[#1f4b99] text-left text-[#5c5c56]">
            <th className="py-2 pr-2 font-semibold">รายการ</th>
            <th className="py-2 pr-2 font-semibold">ราคาตั้งต้น</th>
            <th className="py-2 pr-2 font-semibold">จำนวน</th>
            <th className="py-2 text-right font-semibold">รวม</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((row, index) => (
            <tr key={`${row.name}-${index}`} className="border-b border-[#ecece6]">
              <td className="py-2.5 pr-2 align-top">
                <p className="font-medium">{row.name}</p>
                <p className="text-xs text-[#5c5c56]">
                  {CATEGORY_LABELS[row.category] || row.category}
                </p>
              </td>
              <td className="py-2.5 pr-2 whitespace-nowrap align-top">
                {formatThb(row.unitPrice)} ฿/{row.unit}
              </td>
              <td className="py-2.5 pr-2 whitespace-nowrap align-top">
                {row.quantity} {row.unit}
              </td>
              <td className="py-2.5 text-right font-semibold align-top">
                {formatThb(row.quantity * row.unitPrice)} ฿
              </td>
            </tr>
          ))}
          {labor > 0 && (
            <tr className="border-b border-[#ecece6]">
              <td className="py-2.5 pr-2 font-medium">ค่าแรง / ค่าติดตั้ง</td>
              <td className="py-2.5 pr-2 text-[#5c5c56]">กรอกเอง</td>
              <td className="py-2.5 pr-2">1 งาน</td>
              <td className="py-2.5 text-right font-semibold">
                {formatThb(labor)} ฿
              </td>
            </tr>
          )}
          {misc > 0 && (
            <tr className="border-b border-[#ecece6]">
              <td className="py-2.5 pr-2 font-medium">ค่าใช้จ่ายเบ็ดเตล็ด</td>
              <td className="py-2.5 pr-2 text-[#5c5c56]">กรอกเอง</td>
              <td className="py-2.5 pr-2">1 รายการ</td>
              <td className="py-2.5 text-right font-semibold">
                {formatThb(misc)} ฿
              </td>
            </tr>
          )}
          {lines.length === 0 && labor <= 0 && misc <= 0 && (
            <tr>
              <td colSpan={4} className="py-6 text-center text-[#5c5c56]">
                ยังไม่มีรายการในใบประมาณราคา
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="mt-6 ml-auto w-72 space-y-2 text-sm">
        <div className="flex justify-between text-[#5c5c56]">
          <span>รวมสินค้า (ราคาตั้งต้น × จำนวน)</span>
          <span>{formatThb(productsTotal)} ฿</span>
        </div>
        <div className="flex justify-between text-[#5c5c56]">
          <span>ค่าแรง / ค่าติดตั้ง</span>
          <span>{formatThb(labor)} ฿</span>
        </div>
        <div className="flex justify-between text-[#5c5c56]">
          <span>ค่าใช้จ่ายเบ็ดเตล็ด</span>
          <span>{formatThb(misc)} ฿</span>
        </div>
        <div className="flex justify-between border-t border-[#d6d6d0] pt-2 text-base font-bold text-[#1f4b99]">
          <span>ยอดสุทธิอ้างอิง</span>
          <span>{formatThb(netTotal)} ฿</span>
        </div>
      </div>

      {memo.trim() ? (
        <div className="mt-6 rounded-lg bg-[#f7f7f2] px-4 py-3 text-sm">
          <p className="font-semibold text-[#1f4b99]">หมายเหตุภายใน</p>
          <p className="mt-1 whitespace-pre-wrap text-[#5c5c56]">{memo.trim()}</p>
        </div>
      ) : null}

      <p className="mt-8 text-xs leading-relaxed text-[#5c5c56]">
        เอกสารนี้เป็นใบประมาณราคาสำหรับใช้อ้างอิงภายในเท่านั้น
        ยังไม่รวมมาร์จิ้นและภาษีมูลค่าเพิ่มจนกว่าจะออกใบเสนอราคาจริงให้ลูกค้า
      </p>
    </div>
  );
}
