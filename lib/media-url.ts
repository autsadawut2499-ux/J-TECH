/** URL จาก Vercel Blob */
export function isBlobMediaUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    if (url.startsWith("http://") || url.startsWith("https://")) {
      const host = new URL(url).hostname;
      return host.endsWith(".blob.vercel-storage.com");
    }
  } catch {
    return false;
  }
  return url.includes(".blob.vercel-storage.com");
}

/** URL จาก /uploads บน filesystem (legacy / local fallback) */
export function isLocalUploadUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const base = url.split("?")[0] || "";
  return base.startsWith("/uploads/");
}

/** รูปที่อัปโหลดผ่านระบบ (Blob หรือ /uploads) — รองรับ query เช่น ?v=timestamp */
export function isUploadedMediaUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return isBlobMediaUrl(url) || isLocalUploadUrl(url) || url.includes("/uploads/");
}

const PLACEHOLDER_MEDIA_PATHS = new Set([
  "/images/hero-smart-city.png",
  "/images/hero-smart-city-v2.png",
  "/images/hero-smart-city-hd.webp",
  "/images/hero-smart-city-hd.png",
]);

/** รูป seed / fallback ที่ไม่ควรทับรูปอัปโหลดจาก MongoDB */
export function isPlaceholderMediaUrl(url: string | undefined | null): boolean {
  if (!url?.trim()) return true;
  const base = url.trim().split("?")[0] || "";
  if (PLACEHOLDER_MEDIA_PATHS.has(base)) return true;
  return base.startsWith("/images/hero-smart-city");
}

/**
 * เลือกรูปที่ควรแสดงจริง: อัปโหลด (Blob//uploads) ก่อน → URL จริงอื่นๆ → placeholder
 * ใช้ตอนรวมข้อมูลจาก Project + SiteAsset เพื่อไม่ให้ coverUrl เก่าทับรูปที่อัปโหลดแล้ว
 */
export function pickPreferredMediaUrl(
  ...candidates: Array<string | undefined | null>
): string {
  const cleaned = candidates
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean);

  const uploaded = cleaned.find((value) => isUploadedMediaUrl(value));
  if (uploaded) return uploaded;

  const real = cleaned.find((value) => !isPlaceholderMediaUrl(value));
  if (real) return real;

  return cleaned[0] || "";
}

/** ใส่เวอร์ชันกัน cache ค้างบนเบราว์เซอร์ / Next Image (local uploads เท่านั้น) */
export function versionedMediaUrl(
  url: string,
  updatedAt?: Date | string | null,
): string {
  if (!url) return url;
  // Blob URL เป็น immutable ต่อชื่อไฟล์ UUID — ไม่ต้องเติม query
  if (isBlobMediaUrl(url)) return url.split("?")[0] || url;
  if (!isLocalUploadUrl(url)) return url;

  const stamp = updatedAt ? new Date(updatedAt).getTime() : Date.now();
  if (!Number.isFinite(stamp)) return url;

  const base = url.split("?")[0] || url;
  return `${base}?v=${stamp}`;
}
