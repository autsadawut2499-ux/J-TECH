import sharp from "sharp";
import { mkdir, writeFile, unlink, readFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { del, put } from "@vercel/blob";
import { isBlobMediaUrl, isLocalUploadUrl } from "@/lib/media-url";

const DEFAULT_MAX_WIDTH = 1920;
const SITE_MAX_WIDTH = 2560;
const DEFAULT_QUALITY = 85;
const SITE_QUALITY = 90;

export const UPLOAD_FOLDERS = [
  "projects",
  "articles",
  "site",
  "gallery",
  "media",
] as const;

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export function normalizeUploadFolder(folder: string): UploadFolder {
  if ((UPLOAD_FOLDERS as readonly string[]).includes(folder)) {
    return folder as UploadFolder;
  }
  return "media";
}

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/** Production บน Vercel ต้องใช้ Blob — local อนุญาต fallback เป็นไฟล์ใน public/uploads */
function preferBlobStorage() {
  if (hasBlobToken()) return true;
  if (process.env.VERCEL) {
    throw new Error(
      "ขาด BLOB_READ_WRITE_TOKEN — สร้าง Blob Store ใน Vercel แล้วใส่ token ใน Environment Variables",
    );
  }
  return false;
}

async function optimizeImage(buffer: Buffer, folder: UploadFolder) {
  const maxWidth = folder === "site" ? SITE_MAX_WIDTH : DEFAULT_MAX_WIDTH;
  const quality = folder === "site" ? SITE_QUALITY : DEFAULT_QUALITY;

  return sharp(buffer)
    .rotate()
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
      kernel: sharp.kernel.lanczos3,
    })
    .webp({ quality, effort: 5 })
    .toBuffer();
}

async function saveToLocalFilesystem(
  optimized: Buffer,
  folder: UploadFolder,
  filename: string,
) {
  const uploadsRoot = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadsRoot, { recursive: true });
  const filepath = path.join(uploadsRoot, filename);
  await writeFile(filepath, optimized);
  return {
    url: `/uploads/${folder}/${filename}`,
    size: optimized.length,
    storage: "local" as const,
  };
}

async function saveToVercelBlob(
  optimized: Buffer,
  folder: UploadFolder,
  filename: string,
) {
  const pathname = `uploads/${folder}/${filename}`;
  const blob = await put(pathname, optimized, {
    access: "public",
    contentType: "image/webp",
    addRandomSuffix: false,
  });

  return {
    url: blob.url,
    size: optimized.length,
    storage: "blob" as const,
  };
}

export async function compressAndSaveImage(
  buffer: Buffer,
  folder: UploadFolder = "media",
) {
  const filename = `${randomUUID()}.webp`;
  const optimized = await optimizeImage(buffer, folder);

  if (preferBlobStorage()) {
    return saveToVercelBlob(optimized, folder, filename);
  }

  return saveToLocalFilesystem(optimized, folder, filename);
}

/** อัปโหลดไฟล์ local /uploads/... ขึ้น Blob (ใช้ตอน migrate) */
export async function uploadLocalFileToBlob(localUrl: string) {
  if (!isLocalUploadUrl(localUrl)) {
    throw new Error(`ไม่ใช่ path local upload: ${localUrl}`);
  }
  if (!hasBlobToken()) {
    throw new Error("ต้องการ BLOB_READ_WRITE_TOKEN สำหรับ migrate");
  }

  const clean = localUrl.split("?")[0] || localUrl;
  const filepath = path.join(process.cwd(), "public", clean);
  const buffer = await readFile(filepath);
  const relative = clean.replace(/^\/uploads\//, "uploads/");
  const blob = await put(relative, buffer, {
    access: "public",
    contentType: "image/webp",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return blob.url;
}

/** ลบรูปที่อัปโหลดได้ — รองรับทั้ง Vercel Blob และ /uploads เดิม */
export async function deleteUploadedFile(url: string) {
  const clean = (url || "").trim().split("?")[0] || "";
  if (!clean) return;

  if (isBlobMediaUrl(clean)) {
    try {
      await del(clean);
    } catch {
      // ignore missing / already deleted
    }
    return;
  }

  if (!isLocalUploadUrl(clean)) return;

  const filepath = path.join(process.cwd(), "public", clean);
  try {
    await unlink(filepath);
  } catch {
    // ignore missing file
  }
}
