import type { ContentBlock } from "@/lib/content-blocks";
import {
  blocksFromProjectLegacy,
  firstBlockImage,
  normalizeContentBlocks,
} from "@/lib/content-blocks";

export type CaseStudy = {
  slug: string;
  title: string;
  summary: string;
  stats: string;
  highlight: string;
  coverUrl: string;
  body: string;
  gallery: Array<{ src: string; alt: string; caption: string }>;
  blocks: ContentBlock[];
};

type CaseStudySeed = Omit<CaseStudy, "blocks">;

/** ลำดับแสดงบนหน้าแรก — กริด 2×2 (สนามบินอยู่ช่องล่างขวา) */
const caseStudySeeds: CaseStudySeed[] = [
  {
    slug: "khonkaen-ceramic",
    title: "โรงงานขอนแก่นเซรามิก",
    summary:
      "ติดตั้ง CCTV และขยายจุด Wi-Fi ครอบคลุมพื้นที่โรงงาน เพื่อเฝ้าระวังและรองรับการทำงาน",
    stats: "CCTV 64 ตัว + Wi-Fi",
    highlight: "ติดตั้ง CCTV 64 จุด + Wi-Fi ในโรงงาน",
    coverUrl: "/images/hero-smart-city.png",
    body: "โครงการติดตั้งกล้องวงจรปิดจำนวน 64 ตัว พร้อมขยายจุด Wi-Fi ให้ครอบคลุมพื้นที่โรงงาน ช่วยให้ทีมงานเฝ้าระวังได้ทั่วถึง และรองรับการใช้งานระบบเครือข่ายภายในองค์กรอย่างต่อเนื่อง\n\nขอบเขตงานครอบคลุมการสำรวจหน้างาน ออกแบบจุดติดตั้ง เดินสาย/เชื่อมต่อระบบ และทดสอบการใช้งานหลังติดตั้ง",
    gallery: [
      {
        src: "/images/hero-smart-city.png",
        alt: "งานติดตั้ง CCTV โรงงานขอนแก่นเซรามิก",
        caption: "ติดตั้ง CCTV 64 จุด",
      },
      {
        src: "/images/hero-smart-city.png",
        alt: "จุด Wi-Fi ในโรงงาน",
        caption: "ขยายจุด Wi-Fi ครอบคลุมพื้นที่",
      },
    ],
  },
  {
    slug: "piamsuk-village",
    title: "หมู่บ้านเปี่ยมสุข (เฟส 1-2)",
    summary:
      "วาง CCTV รอบโครงการพร้อม Gate Barrier ควบคุมยานพาหนะเข้า-ออก",
    stats: "CCTV 100+ + Gate Barrier",
    highlight: "ติดตั้ง CCTV 100+ จุด",
    coverUrl: "/images/hero-smart-city.png",
    body: "ติดตั้ง CCTV รอบโครงการมากกว่า 100 ตัว และระบบ Gate Barrier สำหรับควบคุมยานพาหนะเข้า-ออกในเฟส 1-2\n\nช่วยยกระดับความปลอดภัยของผู้อยู่อาศัย พร้อมภาพรวมการเฝ้าระวังรอบโครงการที่ชัดเจนและตรวจสอบย้อนหลังได้",
    gallery: [
      {
        src: "/images/hero-smart-city.png",
        alt: "CCTV หมู่บ้านเปี่ยมสุข",
        caption: "ติดตั้ง CCTV 100+ จุด",
      },
      {
        src: "/images/hero-smart-city.png",
        alt: "Gate Barrier ทางเข้าหมู่บ้านเปี่ยมสุข",
        caption: "Gate Barrier ทางเข้า-ออก",
      },
    ],
  },
  {
    slug: "chattphet-village",
    title: "หมู่บ้านฉัตรเพชร",
    summary:
      "Gate Barrier และ CCTV ครอบคลุมทั้งโครงการ เพื่อยกระดับความปลอดภัยผู้อยู่อาศัย",
    stats: "Gate Barrier + CCTV 100+",
    highlight: "Gate Barrier + CCTV 100+ จุด",
    coverUrl: "/images/hero-smart-city.png",
    body: "วางระบบ Gate Barrier ร่วมกับ CCTV มากกว่า 100 ตัว เพื่อยกระดับความปลอดภัยของผู้อยู่อาศัยทั้งโครงการ\n\nออกแบบให้ใช้งานจริงในชีวิตประจำวันของหมู่บ้าน ทั้งการควบคุมทางเข้าและการเฝ้าระวังพื้นที่สำคัญ",
    gallery: [
      {
        src: "/images/hero-smart-city.png",
        alt: "Gate Barrier หมู่บ้านฉัตรเพชร",
        caption: "Gate Barrier โครงการ",
      },
      {
        src: "/images/hero-smart-city.png",
        alt: "CCTV หมู่บ้านฉัตรเพชร",
        caption: "CCTV 100+ จุด",
      },
    ],
  },
  {
    slug: "khon-kaen-airport",
    title: "สนามบินขอนแก่น",
    summary: "ระบบรักษาความปลอดภัยอาคารผู้โดยสารครบวงจร",
    stats: "Terminal Security",
    highlight: "ระบบรักษาความปลอดภัยอาคารผู้โดยสารครบวงจร",
    coverUrl: "/images/hero-smart-city-hd.webp",
    body: "โครงการระบบรักษาความปลอดภัยอาคารผู้โดยสารสนามบินขอนแก่น ครอบคลุมการเฝ้าระวัง จุดควบคุมการเข้าออก และโครงสร้างพื้นฐานด้านความปลอดภัยในพื้นที่ผู้โดยสาร\n\nออกแบบให้ทำงานต่อเนื่องเสถียร รองรับการใช้งานจริงในสนามบิน และสามารถขยายระบบเพิ่มเติมได้ตามความต้องการของหน่วยงาน",
    gallery: [
      {
        src: "/images/hero-smart-city-hd.webp",
        alt: "สนามบินขอนแก่น — ระบบรักษาความปลอดภัยอาคารผู้โดยสาร",
        caption: "Terminal Security",
      },
      {
        src: "/images/hero-smart-city-hd.webp",
        alt: "ระบบเฝ้าระวังอาคารผู้โดยสารสนามบินขอนแก่น",
        caption: "ระบบรักษาความปลอดภัยอาคารผู้โดยสารครบวงจร",
      },
    ],
  },
];

function withBlocks(seed: CaseStudySeed): CaseStudy {
  const blocks = blocksFromProjectLegacy(seed);
  return {
    ...seed,
    coverUrl: firstBlockImage(blocks) || seed.coverUrl,
    blocks,
  };
}

export const caseStudies: CaseStudy[] = caseStudySeeds.map(withBlocks);

export function caseStudyFromProjectDoc(doc: {
  slug: string;
  title: string;
  summary?: string;
  stats?: string;
  highlight?: string;
  coverUrl?: string;
  body?: string;
  blocks?: ContentBlock[];
  images?: Array<{ url: string; alt?: string; sortOrder?: number }>;
}): CaseStudy {
  const storedBlocks = normalizeContentBlocks(doc.blocks);
  const galleryFromImages = (doc.images || []).map((image) => ({
    src: image.url,
    alt: image.alt || "",
    caption: image.alt || "",
  }));
  const blocks =
    storedBlocks.length > 0
      ? storedBlocks
      : blocksFromProjectLegacy({
          title: doc.title,
          body: doc.body,
          coverUrl: doc.coverUrl,
          gallery: galleryFromImages,
        });

  return {
    slug: doc.slug,
    title: doc.title,
    summary: doc.summary || "",
    stats: doc.stats || "",
    highlight: doc.highlight || doc.stats || "",
    coverUrl: doc.coverUrl || firstBlockImage(blocks) || "",
    body: doc.body || "",
    gallery: galleryFromImages,
    blocks,
  };
}
