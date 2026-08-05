/** พอร์ทัลทางการ AnyDesk (เว็บ / ดาวน์โหลด) */
export const ANYDESK_OFFICIAL_URL = "https://anydesk.com";

/** ทำความสะอาด AnyDesk ID ให้เหลือเฉพาะตัวอักษร/ตัวเลข */
export function normalizeAnydeskId(value: string) {
  return String(value || "")
    .trim()
    .replace(/[\s\-_.]+/g, "")
    .replace(/[^\w]/g, "");
}

/** แสดง ID แบบอ่านง่าย (กลุ่มละ 3 หลักถ้าเป็นตัวเลขล้วน) */
export function formatAnydeskId(anydeskId: string) {
  const id = normalizeAnydeskId(anydeskId);
  if (!id) return "";
  if (/^\d+$/.test(id) && id.length >= 6) {
    return id.replace(/(\d{3})(?=\d)/g, "$1 ");
  }
  return id;
}
