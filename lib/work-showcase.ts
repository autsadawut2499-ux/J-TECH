/**
 * ไฮไลต์ผลงานหน้าแรก — การ์ดลิงก์ไปแกลเลอรี่หมวดนั้น
 * (เส้นทางเก่า /showcase/[slug] ถูก permanent redirect ไป /gallery/*)
 */

export type WorkShowcaseItem = {
  slug: string;
  title: string;
  stat: string;
  summary: string;
  description: string;
  highlights: string[];
  galleryHref: string;
};

export const workShowcaseItems: WorkShowcaseItem[] = [
  {
    slug: "cctv",
    title: "CCTV ครบวงจร",
    stat: "64–100+ จุด / โครงการ",
    summary:
      "ออกแบบจุดติดตั้ง เดินสาย ตั้งค่าระบบ และทดสอบการเฝ้าระวังให้ครอบคลุมพื้นที่เสี่ยง",
    description:
      "บริการติดตั้งกล้องวงจรปิดสำหรับโรงงาน หมู่บ้าน และโครงการขนาดใหญ่ ครอบคลุมตั้งแต่สำรวจหน้างาน ออกแบบจุดติดตั้ง เดินสาย ตั้งค่า NVR/Monitor และการดูภาพผ่านมือถือ พร้อมทดสอบระบบก่อนส่งมอบ",
    highlights: [
      "ออกแบบจุดติดตั้งตามพื้นที่เสี่ยงจริง",
      "รองรับโรงงาน / หมู่บ้าน / อาคารสำนักงาน",
      "ตั้งค่าดูภาพมือถือและศูนย์เฝ้าระวัง",
      "รับประกันงานติดตั้งและอบรมการใช้งาน",
    ],
    galleryHref: "/gallery/cctv",
  },
  {
    slug: "gate-barrier",
    title: "ไม้กั้นรถยนต์",
    stat: "Entrance / Exit Control",
    summary:
      "ติดตั้ง Gate Barrier ทางเข้า-ออก พร้อมตู้ควบคุม รองรับการใช้งานหมู่บ้านและโครงการ",
    description:
      "ติดตั้งระบบไม้กั้นรถยนต์ (Gate Barrier) สำหรับควบคุมยานพาหนะเข้า-ออกหมู่บ้านและโครงการ ครอบคลุมตู้ควบคุม มอเตอร์ แขนไม้กั้น และการเชื่อมต่อกับระบบรักษาความปลอดภัยอื่น ๆ",
    highlights: [
      "ไม้กั้นทางเข้า-ออกแยกเลนได้",
      "ตู้ควบคุมและมอเตอร์มาตรฐานโครงการ",
      "รองรับ Remote / Loop Detector",
      "เชื่อม CCTV และจุดรักษาความปลอดภัยได้",
    ],
    galleryHref: "/gallery/gate-barrier",
  },
  {
    slug: "access-control",
    title: "Access Control",
    stat: "Integrated Security",
    summary:
      "เชื่อมระบบประตูเข้าออกกับกล้องและไม้กั้น ให้ดูแลความปลอดภัยจากจุดเดียว",
    description:
      "ระบบควบคุมการเข้าออก (Access Control) สำหรับประตูคนเดินและจุดสำคัญในโครงการ เชื่อมโยงกับ CCTV และไม้กั้นรถยนต์ เพื่อบริหารสิทธิ์ผู้ใช้งาน บันทึกประวัติ และเฝ้าระวังจากศูนย์กลาง",
    highlights: [
      "ควบคุมสิทธิ์เข้า-ออกตามบุคคล/กลุ่ม",
      "รองรับบัตร / คีย์ / ระบบสมาชิก",
      "เชื่อม CCTV และ Gate Barrier",
      "ตรวจสอบย้อนหลังและรายงานการใช้งาน",
    ],
    galleryHref: "/gallery/access-control",
  },
];
