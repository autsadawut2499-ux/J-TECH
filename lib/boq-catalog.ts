/** 6 หมวดสินค้าหลักสำหรับจัดการสินค้าและเครื่องคำนวณ BOQ */

export const BOQ_PRODUCT_CATEGORIES = [
  {
    key: "camera",
    label: "กล้องและเครื่องบันทึก",
    description: "กล้องวงจรปิด, NVR/DVR, ฮาร์ดดิสก์",
    dbCategories: ["camera"] as const,
    defaultUnit: "ตัว",
    createCategory: "camera" as const,
    qtyLabel: "จำนวน",
  },
  {
    key: "cable",
    label: "สายสัญญาณ",
    description: "สาย LAN, สาย RG6, สายไฟ",
    dbCategories: ["cable"] as const,
    defaultUnit: "เมตร",
    createCategory: "cable" as const,
    qtyLabel: "ความยาว (เมตร)",
  },
  {
    key: "conduit",
    label: "ท่อและอุปกรณ์เดินสาย",
    description: "ท่อ PVC/EMT, รางเก็บสาย, กล่องพักสาย",
    dbCategories: ["conduit"] as const,
    defaultUnit: "เส้น",
    createCategory: "conduit" as const,
    qtyLabel: "จำนวน",
  },
  {
    key: "power",
    label: "ระบบไฟและเครือข่าย",
    description: "สวิตช์ PoE, พาวเวอร์ซัพพลาย, ยูพีเอส",
    dbCategories: ["power"] as const,
    defaultUnit: "เครื่อง",
    createCategory: "power" as const,
    qtyLabel: "จำนวน",
  },
  {
    key: "security",
    label: "ระบบความปลอดภัยอื่น ๆ",
    description: "แอคเซสคอนโทรล, ไม้กั้นรถยนต์, สัญญาณกันขโมย",
    dbCategories: ["security", "barrier"] as const,
    defaultUnit: "ชุด",
    createCategory: "security" as const,
    qtyLabel: "จำนวน",
  },
  {
    key: "labor",
    label: "ค่าแรงและบริการ",
    description: "ค่าติดตั้ง, ค่าเดินสาย, ค่าบริการ",
    dbCategories: ["labor"] as const,
    defaultUnit: "งาน",
    createCategory: "labor" as const,
    qtyLabel: "จำนวน",
  },
] as const;

export type BoqProductCategoryKey =
  (typeof BOQ_PRODUCT_CATEGORIES)[number]["key"];

export const BOQ_DB_CATEGORIES: string[] = Array.from(
  new Set(BOQ_PRODUCT_CATEGORIES.flatMap((c) => [...c.dbCategories])),
);

/** ส่วนเมนูเลือกในเครื่องคำนวณต้นทุน */
export const BOQ_SECTIONS = BOQ_PRODUCT_CATEGORIES.map((cat) => ({
  key: cat.key,
  label: cat.label,
  categories: [...cat.dbCategories],
  qtyLabel: cat.qtyLabel,
  hint: cat.description,
}));
