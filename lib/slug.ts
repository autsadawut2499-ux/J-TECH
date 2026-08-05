/**
 * สร้าง slug ที่อ่านง่ายและเหมาะกับ SEO
 * รองรับภาษาไทย + อังกฤษ — แนะนำให้แอดมินใส่ slug อังกฤษ เช่น khon-kaen-airport
 */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\u0E00-\u0E7F\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** แมป slug เก่า → slug ใหม่ที่อ่านง่ายกว่า */
export const PROJECT_SLUG_ALIASES: Record<string, string> = {
  "khonkaen-airport": "khon-kaen-airport",
};

export function resolveProjectSlug(slug: string) {
  return PROJECT_SLUG_ALIASES[slug] || slug;
}
