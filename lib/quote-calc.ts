export type QuoteCatalogItem = {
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

export type QuoteSelectionMap = Record<string, number>;

export type QuoteLine = {
  itemKey: string;
  category: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type QuoteTotals = {
  lines: QuoteLine[];
  subtotal: number;
  vatPercent: number;
  vatAmount: number;
  grandTotal: number;
};

export function formatThb(amount: number) {
  return new Intl.NumberFormat("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function buildQuoteTotals(
  catalog: QuoteCatalogItem[],
  selections: QuoteSelectionMap,
  vatPercent: number,
): QuoteTotals {
  const lines: QuoteLine[] = [];

  for (const item of catalog) {
    if (!item.active) continue;
    const qty = Number(selections[item.itemKey] || 0);
    if (qty <= 0) continue;
    const quantity = Math.min(item.maxQty, Math.max(item.minQty, qty));
    const lineTotal = quantity * item.unitPrice;
    lines.push({
      itemKey: item.itemKey,
      category: item.category,
      name: item.name,
      unit: item.unit,
      quantity,
      unitPrice: item.unitPrice,
      lineTotal,
    });
  }

  lines.sort((a, b) => a.category.localeCompare(b.category));

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const vatAmount = Math.round((subtotal * vatPercent) / 100);
  const grandTotal = subtotal + vatAmount;

  return { lines, subtotal, vatPercent, vatAmount, grandTotal };
}

export function makeQuoteNumber(prefix: string, date = new Date()) {
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefix || "JTQ"}-${y}${m}${d}-${rand}`;
}

export const QUOTE_CATEGORY_OPTIONS = [
  "package",
  "camera",
  "cable",
  "conduit",
  "power",
  "security",
  "barrier",
  "addon",
  "labor",
] as const;

export type QuoteCategoryOption = (typeof QUOTE_CATEGORY_OPTIONS)[number];

export const CATEGORY_LABELS: Record<string, string> = {
  package: "แพ็กเกจกล้องวงจรปิด",
  camera: "กล้องและเครื่องบันทึก",
  cable: "สายสัญญาณ",
  conduit: "ท่อและอุปกรณ์เดินสาย",
  power: "ระบบไฟและเครือข่าย",
  security: "ระบบความปลอดภัยอื่น ๆ",
  barrier: "ไม้กั้นรถยนต์",
  addon: "บริการเสริม",
  labor: "ค่าแรงและบริการ",
  manual: "รายการอื่น",
};

export { BOQ_SECTIONS } from "@/lib/boq-catalog";
