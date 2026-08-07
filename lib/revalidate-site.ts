import { revalidatePath } from "next/cache";

type RevalidateScope = "all" | "media" | "blog" | "projects" | "quote";

/** รีเฟรชหน้าเว็บสาธารณะหลังเปลี่ยนรูป/เนื้อหา — แยก scope เพื่อไม่ invalidate ทั้งไซต์ทุกครั้ง */
export function revalidatePublicSite(options?: {
  blogSlug?: string;
  scope?: RevalidateScope;
}) {
  const scope = options?.scope ?? "all";

  // layout ครอบคลุมโลโก้ / floating contact / ส่วนกลาง
  revalidatePath("/", "layout");
  revalidatePath("/", "page");

  if (scope === "all" || scope === "media") {
    revalidatePath("/gallery");
    revalidatePath("/gallery", "layout");
    revalidatePath("/gallery/[category]", "page");
    revalidatePath("/gallery/cctv");
    revalidatePath("/gallery/gate-barrier");
    revalidatePath("/gallery/access-control");
    revalidatePath("/services");
  }

  if (scope === "all" || scope === "projects" || scope === "media") {
    revalidatePath("/projects/[slug]", "page");
  }

  if (scope === "all" || scope === "blog") {
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    if (options?.blogSlug) {
      revalidatePath(`/blog/${options.blogSlug}`);
    }
  }

  if (scope === "all" || scope === "quote") {
    revalidatePath("/quote");
  }

  if (scope === "all") {
    revalidatePath("/contact");
    revalidatePath("/privacy");
  }
}
