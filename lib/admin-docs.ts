export type DocLineInput = {
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

export function calcDocTotals(lines: DocLineInput[], vatPercent: number) {
  const normalized = lines
    .filter((l) => l.name.trim())
    .map((l) => {
      const quantity = Math.max(0, Number(l.quantity) || 0);
      const unitPrice = Math.max(0, Number(l.unitPrice) || 0);
      return {
        name: l.name.trim(),
        unit: l.unit || "รายการ",
        quantity,
        unitPrice,
        lineTotal: quantity * unitPrice,
      };
    });

  const subtotal = normalized.reduce((sum, l) => sum + l.lineTotal, 0);
  const vatAmount = Math.round((subtotal * vatPercent) / 100);
  const grandTotal = subtotal + vatAmount;
  return { lines: normalized, subtotal, vatPercent, vatAmount, grandTotal };
}

export function makeDocNumber(prefix: string, date = new Date()) {
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  new: "ใหม่",
  contacted: "ติดต่อแล้ว",
  in_progress: "กำลังดำเนินการ",
  won: "ปิดการขาย",
  lost: "ยกเลิก",
};

export const LEAD_STATUS_LABELS: Record<string, string> = {
  new: "ใหม่",
  contacted: "ติดต่อแล้ว",
  qualified: "มีโอกาส",
  converted: "แปลงเป็นลูกค้าแล้ว",
  closed: "ปิดเคส",
};

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  landing: "หน้าแรก",
  contact: "หน้าติดต่อเรา",
  website: "เว็บไซต์",
  "quote-generator": "เครื่องคำนวณใบเสนอราคา",
};

export const APPOINTMENT_TYPE_LABELS: Record<string, string> = {
  survey: "สำรวจหน้างาน",
  install: "ติดตั้ง",
  meeting: "เข้าพบลูกค้า",
  service: "บริการหลังขาย",
  other: "อื่น ๆ",
};

/** หมวดลูกค้าในฟอร์มนัดหมาย */
export const APPOINTMENT_CUSTOMER_CATEGORY_LABELS: Record<string, string> = {
  new: "ลูกค้าใหม่",
  existing: "ลูกค้าเก่า / ลูกค้าประจำ",
  support: "บริการหลังการขาย / ซัพพอร์ต",
  partner: "พาร์ทเนอร์ / ผู้รับเหมา",
};

export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  scheduled: "นัดแล้ว",
  confirmed: "ยืนยันแล้ว",
  done: "เสร็จสิ้น",
  cancelled: "ยกเลิก",
};

export const INVOICE_TYPE_LABELS: Record<string, string> = {
  invoice: "ใบแจ้งหนี้ / บิล",
  receipt: "ใบเสร็จรับเงิน",
  delivery: "ใบส่งของ",
};

export const INVOICE_STATUS_LABELS: Record<string, string> = {
  draft: "ฉบับร่าง",
  issued: "ออกเอกสารแล้ว",
  paid: "ชำระแล้ว",
  void: "ยกเลิก",
};
