import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { defaultCctvPackages } from "../lib/cctv-packages";
import {
  defaultQuoteItems,
  defaultQuoteSettings,
} from "../lib/quote-defaults";
import { User } from "../models/User";
import { Project } from "../models/Project";
import { Article } from "../models/Article";
import { CctvPackage } from "../models/CctvPackage";
import { QuoteItem } from "../models/QuoteItem";
import { QuoteSettings } from "../models/QuoteSettings";
import { DEFAULT_SITE_ASSET_SLOTS } from "../lib/site-assets";
import { SiteAsset } from "../models/SiteAsset";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const email = (process.env.ADMIN_EMAIL || "admin@jtech.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "JTechAdmin2026!";
  const passwordHash = await bcrypt.hash(password, 10);

  await User.findOneAndUpdate(
    { email },
    { email, passwordHash, role: "admin" },
    { upsert: true, returnDocument: "after" },
  );
  console.log(`Admin user ready: ${email}`);

  const projects = [
    {
      title: "โรงงานขอนแก่นเซรามิก",
      slug: "khonkaen-ceramic",
      summary: "ติดตั้งระบบ CCTV และจุด Wi-Fi ครอบคลุมพื้นที่โรงงาน",
      body: "โครงการติดตั้งกล้องวงจรปิดจำนวน 64 ตัว พร้อมขยายจุด Wi-Fi เพื่อรองรับการทำงานและการเฝ้าระวังในพื้นที่โรงงานอย่างครอบคลุม",
      stats: "CCTV 64 ตัว + Wi-Fi",
      highlight: "ติดตั้ง CCTV 64 จุด + Wi-Fi ในโรงงาน",
      coverUrl: "/images/hero-smart-city.png",
      sortOrder: 1,
    },
    {
      title: "หมู่บ้านเปี่ยมสุข (เฟส 1-2)",
      slug: "piamsuk-village",
      summary: "วางระบบ CCTV รอบโครงการพร้อม Gate Barrier",
      body: "ติดตั้ง CCTV รอบโครงการมากกว่า 100 ตัว และระบบ Gate Barrier สำหรับควบคุมยานพาหนะเข้า-ออกเฟส 1-2",
      stats: "CCTV 100+ ตัว + Gate Barrier",
      highlight: "ติดตั้ง CCTV 100+ จุด",
      coverUrl: "/images/hero-smart-city.png",
      sortOrder: 2,
    },
    {
      title: "หมู่บ้านฉัตรเพชร",
      slug: "chattphet-village",
      summary: "Gate Barrier และ CCTV ครอบคลุมทั้งโครงการ",
      body: "วางระบบ Gate Barrier ร่วมกับ CCTV มากกว่า 100 ตัว เพื่อยกระดับความปลอดภัยของผู้อยู่อาศัยทั้งโครงการ",
      stats: "Gate Barrier + CCTV 100+",
      highlight: "Gate Barrier + CCTV 100+ จุด",
      coverUrl: "/images/hero-smart-city.png",
      sortOrder: 3,
    },
    {
      title: "สนามบินขอนแก่น",
      slug: "khon-kaen-airport",
      summary: "ระบบรักษาความปลอดภัยอาคารผู้โดยสารครบวงจร",
      body: "โครงการระบบรักษาความปลอดภัยอาคารผู้โดยสารสนามบินขอนแก่น ครอบคลุมการเฝ้าระวัง จุดควบคุมการเข้าออก และโครงสร้างพื้นฐานด้านความปลอดภัยในพื้นที่ผู้โดยสาร",
      stats: "Terminal Security",
      highlight: "ระบบรักษาความปลอดภัยอาคารผู้โดยสารครบวงจร",
      coverUrl: "/images/hero-smart-city-hd.webp",
      sortOrder: 4,
    },
  ];

  for (const project of projects) {
    await Project.findOneAndUpdate({ slug: project.slug }, project, {
      upsert: true,
      returnDocument: "after",
    });
  }
  console.log(`Seeded ${projects.length} projects`);

  await Article.findOneAndUpdate(
    { slug: "it-outsource-worth-it" },
    {
      title: "IT Outsource คุ้มค่าอย่างไรสำหรับองค์กรขนาดกลาง",
      slug: "it-outsource-worth-it",
      excerpt:
        "สรุปข้อดีของการจ้างทีม IT Outsource เทียบกับการจ้างพนักงานประจำ พร้อมแนวทางคุมงบรายเดือน",
      content:
        "## IT Outsource คืออะไร\n\nIT Outsource คือการมอบหมายงานดูแลระบบไอทีให้องค์กรภายนอกที่มีทีมผู้เชี่ยวชาญ ช่วยลดต้นทุนจ้างประจำ และเพิ่มความต่อเนื่องของระบบ\n\n## คุ้มค่าอย่างไรเมื่อเทียบจ้างพนักงานประจำ\n\n### ลดต้นทุนคงที่\nองค์กรไม่ต้องแบกเงินเดือน สวัสดิการ และค่าฝึกอบรมของทีมไอทีเต็มอัตรา\n\n### ได้ทีมหลายทักษะในงบเดียว\nครอบคลุม Network, Server, Helpdesk และงานหน้างาน โดยไม่ต้องจ้างหลายตำแหน่ง\n\n## แพ็กเกจเริ่มต้นที่คุมงบได้\n\nสำหรับองค์กรที่ต้องการความเสถียรของระบบเครือข่าย CCTV และ Helpdesk แพ็กเกจดูแลรายเดือนเริ่มต้นที่ 4,990 บาท/เดือน ช่วยวางแผนค่าใช้จ่ายได้ชัดเจน\n\n## สรุป\n\nหากองค์กรต้องการความเสถียร คุมงบได้ และมีทีมตอบสนองเมื่อเกิดปัญหา IT Outsource เป็นทางเลือกที่คุ้มค่าสำหรับการเติบโตระยะยาว",
      coverUrl: "/images/hero-smart-city.png",
      status: "published",
      publishedAt: new Date(),
    },
    { upsert: true, returnDocument: "after" },
  );
  console.log("Seeded sample article");

  for (const pkg of defaultCctvPackages) {
    const {
      packageKey,
      name,
      subtitle,
      price,
      unit,
      note,
      badge,
      featured,
      active,
      sortOrder,
      specs,
      features,
    } = pkg;
    await CctvPackage.findOneAndUpdate(
      { packageKey },
      {
        packageKey,
        name,
        subtitle,
        price,
        unit,
        note,
        badge,
        featured,
        active,
        sortOrder,
        specs,
        features,
      },
      { upsert: true, returnDocument: "after" },
    );
  }
  console.log(`Seeded ${defaultCctvPackages.length} CCTV packages`);

  await QuoteSettings.findOneAndUpdate(
    { key: "default" },
    defaultQuoteSettings,
    { upsert: true, returnDocument: "after" },
  );
  console.log("Seeded quote settings");

  for (const item of defaultQuoteItems) {
    await QuoteItem.findOneAndUpdate({ itemKey: item.itemKey }, item, {
      upsert: true,
      returnDocument: "after",
    });
  }
  console.log(`Seeded ${defaultQuoteItems.length} quote catalog items`);

  for (const slot of DEFAULT_SITE_ASSET_SLOTS) {
    await SiteAsset.findOneAndUpdate(
      { key: slot.key },
      {
        $set: {
          label: slot.label,
          group: slot.group,
          sortOrder: slot.sortOrder,
        },
        $setOnInsert: {
          key: slot.key,
          url: slot.defaultUrl,
          alt: slot.alt,
          category: slot.category || "",
          caption: slot.caption || "",
          tag: slot.tag || "",
          active: true,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${DEFAULT_SITE_ASSET_SLOTS.length} site image slots`);

  await mongoose.disconnect();
  console.log("Done");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
