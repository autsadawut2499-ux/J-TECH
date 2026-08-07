/**
 * Portfolio / Gallery data source.
 * เพิ่มผลงานใหม่ได้โดย push เข้า `portfolioGallery` — หน้าเว็บจะเรนเดอร์อัตโนมัติ
 */

export type GalleryCategory = "cctv" | "gate-barrier" | "access-control";

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tag: string;
  category: GalleryCategory;
};

export const GALLERY_FILTERS = [
  { id: "all" as const, label: "ทั้งหมด" },
  { id: "cctv" as const, label: "กล้องวงจรปิด" },
  { id: "gate-barrier" as const, label: "ไม้กั้นรถยนต์" },
  { id: "access-control" as const, label: "Access Control" },
];

export type GalleryFilterId = (typeof GALLERY_FILTERS)[number]["id"];

/** path segment สำหรับ /gallery/[category] */
export const GALLERY_CATEGORY_PATHS: GalleryCategory[] = [
  "cctv",
  "gate-barrier",
  "access-control",
];

/** แปลงค่าหมวดจากแอดมิน/DB ให้เป็น slug มาตรฐาน */
export function normalizeGalleryCategory(
  value?: string | null,
): GalleryCategory | null {
  if (!value) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw) return null;
  if (raw === "barrier" || raw === "gate" || raw === "gatebarrier") {
    return "gate-barrier";
  }
  if (
    raw === "access" ||
    raw === "accesscontrol" ||
    raw === "access-control"
  ) {
    return "access-control";
  }
  if (raw === "cctv" || raw === "camera" || raw === "กล้องวงจรปิด") {
    return "cctv";
  }
  if (raw === "ไม้กั้นรถยนต์" || raw === "gate-barrier") {
    return "gate-barrier";
  }
  if (raw === "ระบบควบคุมการเข้าออก" || raw === "access control") {
    return "access-control";
  }
  if (GALLERY_CATEGORY_PATHS.includes(raw as GalleryCategory)) {
    return raw as GalleryCategory;
  }
  return null;
}

/** เดาหมวดจาก key เช่น gallery:barrier-1 / gallery:cctv-2 */
export function inferGalleryCategoryFromKey(
  key?: string | null,
): GalleryCategory | null {
  if (!key) return null;
  const id = key.startsWith("gallery:") ? key.slice("gallery:".length) : key;
  if (id.startsWith("custom-")) return null;
  if (id.startsWith("barrier") || id.startsWith("gate-barrier")) {
    return "gate-barrier";
  }
  if (id.startsWith("access")) return "access-control";
  if (id.startsWith("cctv")) return "cctv";
  return null;
}

/** หมวดสำหรับแสดงบนเว็บ */
export function resolveGalleryItemCategory(
  key: string,
  category?: string | null,
): GalleryCategory {
  // รายการที่แอดมินเพิ่มเอง — ใช้หมวดที่เลือกในหลังบ้าน
  if (key.includes("custom-")) {
    return normalizeGalleryCategory(category) || "cctv";
  }
  // สล็อตมาตรฐาน (cctv-*/barrier-*/access-*) — ใช้หมวดจาก key ให้ตรงชุดรูป
  return (
    inferGalleryCategoryFromKey(key) ||
    normalizeGalleryCategory(category) ||
    "cctv"
  );
}

/** รองรับ slug เก่าเช่น barrier → gate-barrier */
export function resolveGalleryCategory(
  value?: string | null,
): GalleryFilterId {
  if (!value || value === "all") return "all";
  const normalized = normalizeGalleryCategory(value);
  if (normalized) return normalized;
  return "all";
}

export function galleryPathForFilter(filter: GalleryFilterId) {
  return filter === "all" ? "/gallery" : `/gallery/${filter}`;
}

export const GALLERY_PLACEHOLDER = "/images/hero-smart-city-v2.png";

export const portfolioGallery: GalleryImage[] = [
  {
    id: "cctv-1",
    src: GALLERY_PLACEHOLDER,
    alt: "ติดตั้ง CCTV โรงงานขอนแก่นเซรามิก",
    caption: "โรงงานขอนแก่นเซรามิก — CCTV 64 จุด",
    tag: "โรงงาน",
    category: "cctv",
  },
  {
    id: "cctv-2",
    src: GALLERY_PLACEHOLDER,
    alt: "CCTV รอบหมู่บ้านเปี่ยมสุข",
    caption: "หมู่บ้านเปี่ยมสุข — CCTV 100+ จุด",
    tag: "หมู่บ้าน",
    category: "cctv",
  },
  {
    id: "cctv-3",
    src: GALLERY_PLACEHOLDER,
    alt: "CCTV หมู่บ้านฉัตรเพชร",
    caption: "หมู่บ้านฉัตรเพชร — ครอบคลุมทั้งโครงการ",
    tag: "หมู่บ้าน",
    category: "cctv",
  },
  {
    id: "cctv-4",
    src: GALLERY_PLACEHOLDER,
    alt: "จุดติดตั้งกล้องมุมสูง",
    caption: "มุมสูง / จุดเสี่ยงหลัก",
    tag: "CCTV",
    category: "cctv",
  },
  {
    id: "cctv-5",
    src: GALLERY_PLACEHOLDER,
    alt: "ตู้ระบบและหัวจ่ายสัญญาณ CCTV",
    caption: "ตู้ระบบและสายสัญญาณ",
    tag: "ระบบ",
    category: "cctv",
  },
  {
    id: "cctv-6",
    src: GALLERY_PLACEHOLDER,
    alt: "มอนิเตอร์ดูภาพวงจรปิด",
    caption: "ศูนย์เฝ้าระวัง / Monitor Wall",
    tag: "Control",
    category: "cctv",
  },
  {
    id: "cctv-7",
    src: GALLERY_PLACEHOLDER,
    alt: "CCTV ทางเข้าโครงการ",
    caption: "กล้องทางเข้า-ออกโครงการ",
    tag: "Entrance",
    category: "cctv",
  },
  {
    id: "cctv-8",
    src: GALLERY_PLACEHOLDER,
    alt: "CCTV พื้นที่จอดรถ",
    caption: "ครอบคลุมลานจอดรถและพื้นที่ส่วนกลาง",
    tag: "Parking",
    category: "cctv",
  },
  {
    id: "barrier-1",
    src: GALLERY_PLACEHOLDER,
    alt: "ไม้กั้นรถยนต์หมู่บ้านเปี่ยมสุข",
    caption: "เปี่ยมสุข — Gate Barrier ทางเข้าหลัก",
    tag: "Gate Barrier",
    category: "gate-barrier",
  },
  {
    id: "barrier-2",
    src: GALLERY_PLACEHOLDER,
    alt: "ไม้กั้นรถยนต์หมู่บ้านฉัตรเพชร",
    caption: "ฉัตรเพชร — ระบบไม้กั้นครบวงจร",
    tag: "Gate Barrier",
    category: "gate-barrier",
  },
  {
    id: "barrier-3",
    src: GALLERY_PLACEHOLDER,
    alt: "ตู้ควบคุมไม้กั้นรถยนต์",
    caption: "ตู้ควบคุมและมอเตอร์ไม้กั้น",
    tag: "Control",
    category: "gate-barrier",
  },
  {
    id: "barrier-4",
    src: GALLERY_PLACEHOLDER,
    alt: "ไม้กั้นคู่ทางเข้า-ออก",
    caption: "ทางเข้า-ออกแยกเลนชัดเจน",
    tag: "Entrance",
    category: "gate-barrier",
  },
  {
    id: "barrier-5",
    src: GALLERY_PLACEHOLDER,
    alt: "ไม้กั้นพร้อมป้ายโครงการ",
    caption: "ติดตั้งคู่กับป้ายและจุดรักษาความปลอดภัย",
    tag: "Security",
    category: "gate-barrier",
  },
  {
    id: "barrier-6",
    src: GALLERY_PLACEHOLDER,
    alt: "งานติดตั้งไม้กั้นหน้างานจริง",
    caption: "หน้างานติดตั้งและทดสอบระบบ",
    tag: "Install",
    category: "gate-barrier",
  },
  {
    id: "access-1",
    src: GALLERY_PLACEHOLDER,
    alt: "Access Control ประตูทางเข้าโครงการ",
    caption: "ประตูเข้าออกพร้อมระบบบัตร/คีย์",
    tag: "Door",
    category: "access-control",
  },
  {
    id: "access-2",
    src: GALLERY_PLACEHOLDER,
    alt: "ตู้ควบคุม Access Control",
    caption: "ตู้ระบบและจุดลงทะเบียนผู้ใช้งาน",
    tag: "Control",
    category: "access-control",
  },
  {
    id: "access-3",
    src: GALLERY_PLACEHOLDER,
    alt: "Access Control เชื่อม CCTV",
    caption: "เชื่อมระบบเข้าออกกับกล้องวงจรปิด",
    tag: "Integration",
    category: "access-control",
  },
  {
    id: "access-4",
    src: GALLERY_PLACEHOLDER,
    alt: "จุดสแกนบัตร Access Control",
    caption: "จุดสแกนสิทธิ์เข้า-ออกอาคาร",
    tag: "Reader",
    category: "access-control",
  },
];

export function filterGallery(
  images: GalleryImage[],
  filter: GalleryFilterId,
) {
  if (filter === "all") return images;
  return images.filter((image) => image.category === filter);
}

/**
 * ตัวอย่างแกลเลอรี่หน้าแรก — เก็บครบทุกหมวดแต่จำกัดจำนวนต่อหมวด
 * เพื่อไม่ส่งทั้งคลังรูปเข้า client props
 */
export function pickBalancedGalleryPreview(
  images: GalleryImage[],
  perCategory = 6,
): GalleryImage[] {
  const buckets: Record<GalleryCategory, GalleryImage[]> = {
    cctv: [],
    "gate-barrier": [],
    "access-control": [],
  };

  for (const image of images) {
    const bucket = buckets[image.category];
    if (bucket && bucket.length < perCategory) bucket.push(image);
  }

  return [
    ...buckets.cctv,
    ...buckets["gate-barrier"],
    ...buckets["access-control"],
  ];
}

export function categoryLabel(category: GalleryCategory) {
  switch (category) {
    case "cctv":
      return "กล้องวงจรปิด";
    case "gate-barrier":
      return "ไม้กั้นรถยนต์";
    case "access-control":
      return "Access Control";
    default:
      return category;
  }
}
