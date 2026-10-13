/**
 * Client-safe contact helpers (no Node/mongoose imports).
 *
 * Env fallbacks (optional — prefer Admin → ตั้งค่า):
 * NEXT_PUBLIC_CONTACT_PHONE=0841906030
 * NEXT_PUBLIC_LINE_URL=https://line.me/R/ti/p/@JTABSOLUTE
 */
export const CONTACT_PHONE_ENV =
  process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "";

export const LINE_URL_ENV = process.env.NEXT_PUBLIC_LINE_URL?.trim() || "";

export function phoneTelHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

/** แปลง Line ID / URL ให้เป็นลิงก์เปิดแชทได้ */
export function normalizeLineUrl(input: string) {
  const value = String(input || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.includes("line.me")) {
    return value.startsWith("//") ? `https:${value}` : `https://${value}`;
  }
  const id = value.startsWith("@") ? value : `@${value}`;
  return `https://line.me/R/ti/p/${id}`;
}

export type FloatingContactChannels = {
  phone: string;
  lineUrl: string;
  mainEmail: string;
  salesEmail: string;
  supportEmail: string;
};
