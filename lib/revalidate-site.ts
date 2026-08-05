import { revalidatePath } from "next/cache";

/** รีเฟรชหน้าเว็บสาธารณะหลังเปลี่ยนรูป/เนื้อหา */
export function revalidatePublicSite(options?: { blogSlug?: string }) {
  // layout ทั้งไซต์ — ครอบคลุมโลโก้ / hero / ส่วนใหญ่ของหน้าแรก
  revalidatePath("/", "layout");
  revalidatePath("/", "page");

  revalidatePath("/gallery");
  revalidatePath("/gallery", "layout");
  revalidatePath("/gallery/[category]", "page");
  revalidatePath("/gallery/cctv");
  revalidatePath("/gallery/gate-barrier");
  revalidatePath("/gallery/access-control");

  revalidatePath("/services");
  revalidatePath("/projects");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  if (options?.blogSlug) {
    revalidatePath(`/blog/${options.blogSlug}`);
  }
  revalidatePath("/contact");
  revalidatePath("/quote");
  revalidatePath("/privacy");
}
