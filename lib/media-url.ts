/** URL จาก /uploads (รองรับ query เช่น ?v=timestamp) */
export function isUploadedMediaUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return url.startsWith("/uploads/") || url.includes("/uploads/");
}

/** ใส่เวอร์ชันกัน cache ค้างบนเบราว์เซอร์ / Next Image */
export function versionedMediaUrl(
  url: string,
  updatedAt?: Date | string | null,
): string {
  if (!url) return url;
  if (!url.startsWith("/uploads/")) return url;

  const stamp = updatedAt ? new Date(updatedAt).getTime() : Date.now();
  if (!Number.isFinite(stamp)) return url;

  const base = url.split("?")[0] || url;
  return `${base}?v=${stamp}`;
}
