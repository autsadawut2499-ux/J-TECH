import type { ContentBlock } from "@/lib/content-blocks";

export type PackageSpec = { label: string; value: string };

export type CctvPackageData = {
  id: string;
  packageKey: string;
  name: string;
  subtitle: string;
  price: string;
  unit: string;
  note: string;
  badge: string;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  specs: PackageSpec[];
  features: string[];
  blocks: ContentBlock[];
};

export const defaultCctvPackages: CctvPackageData[] = [
  {
    id: "basic",
    packageKey: "basic",
    name: "CCTV Basic",
    subtitle: "บ้านพัก / สำนักงานขนาดเล็ก",
    price: "29,900",
    unit: "บาท",
    note: "ราคาเริ่มต้น* รวมติดตั้งพื้นฐาน",
    badge: "",
    featured: false,
    active: true,
    sortOrder: 1,
    specs: [
      { label: "จำนวนกล้อง", value: "8 จุด" },
      { label: "ความละเอียด", value: "2–5 MP" },
      { label: "เครื่องบันทึก", value: "NVR 8 CH" },
      { label: "ฮาร์ดดิสก์", value: "1–2 TB" },
    ],
    features: [
      "กล้องกันน้ำสำหรับภายนอก/ภายใน",
      "ดูภาพผ่านมือถือ (App)",
      "ติดตั้งและทดสอบระบบ",
      "รับประกันงานติดตั้ง 1 ปี",
      "อบรมการใช้งานเบื้องต้น",
    ],
    blocks: [],
  },
  {
    id: "standard",
    packageKey: "standard",
    name: "CCTV Standard",
    subtitle: "หมู่บ้าน / ร้านค้า / สำนักงาน",
    price: "59,900",
    unit: "บาท",
    note: "แพ็กเกจยอดนิยม* คุ้มค่าที่สุด",
    badge: "แนะนำ",
    featured: true,
    active: true,
    sortOrder: 2,
    specs: [
      { label: "จำนวนกล้อง", value: "16 จุด" },
      { label: "ความละเอียด", value: "5 MP+" },
      { label: "เครื่องบันทึก", value: "NVR 16 CH" },
      { label: "ฮาร์ดดิสก์", value: "2–4 TB" },
    ],
    features: [
      "ครอบคลุมทางเข้า-ออกและพื้นที่เสี่ยง",
      "ดูภาพมือถือ + สำนักงานพร้อมกัน",
      "ออกแบบจุดติดตั้งหน้างาน",
      "รับประกันงานติดตั้ง 1 ปี",
      "ซัพพอร์ตหลังติดตั้ง 90 วัน",
      "อัปเกรดเชื่อม Gate Barrier ได้",
    ],
    blocks: [],
  },
  {
    id: "pro",
    packageKey: "pro",
    name: "CCTV Pro",
    subtitle: "โรงงาน / โครงการขนาดใหญ่",
    price: "119,000",
    unit: "บาท",
    note: "ราคาเริ่มต้น* ตามหน้างานจริง",
    badge: "องค์กร",
    featured: false,
    active: true,
    sortOrder: 3,
    specs: [
      { label: "จำนวนกล้อง", value: "32 จุด+" },
      { label: "ความละเอียด", value: "5–8 MP" },
      { label: "เครื่องบันทึก", value: "NVR 32 CH+" },
      { label: "ฮาร์ดดิสก์", value: "4–8 TB" },
    ],
    features: [
      "ออกแบบครอบคลุมทั้งโครงการ",
      "รองรับ Monitor Wall / ห้องเฝ้าระวัง",
      "วางแผนขยายจุดเพิ่มในอนาคต",
      "รับประกันงานติดตั้ง 1–2 ปี",
      "ทีม Onsite สำรวจและส่งมอบ",
      "เชื่อม Access Control / ไม้กั้นได้",
    ],
    blocks: [],
  },
];
