import sharp from "sharp";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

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

export async function compressAndSaveImage(
  buffer: Buffer,
  folder: UploadFolder = "media",
) {
  const uploadsRoot = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadsRoot, { recursive: true });

  const filename = `${randomUUID()}.webp`;
  const filepath = path.join(uploadsRoot, filename);

  const maxWidth = folder === "site" ? SITE_MAX_WIDTH : DEFAULT_MAX_WIDTH;
  const quality = folder === "site" ? SITE_QUALITY : DEFAULT_QUALITY;

  const optimized = await sharp(buffer)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })
    .webp({ quality, effort: 5 })
    .toBuffer();

  await writeFile(filepath, optimized);

  return {
    url: `/uploads/${folder}/${filename}`,
    size: optimized.length,
  };
}

/** ลบไฟล์ใน /uploads เท่านั้น (ไม่ลบของใน /images) */
export async function deleteUploadedFile(url: string) {
  if (!url.startsWith("/uploads/")) return;
  const filepath = path.join(process.cwd(), "public", url);
  try {
    await unlink(filepath);
  } catch {
    // ignore missing file
  }
}
