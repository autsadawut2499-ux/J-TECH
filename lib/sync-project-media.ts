import { connectDB } from "@/lib/mongodb";
import { Project } from "@/models/Project";

/**
 * เมื่อแอดมินเปลี่ยนรูปผ่าน SiteAsset ของโครงการ
 * ให้ซิงก์เข้า Project.coverUrl / blocks ด้วย เพื่อไม่ให้ข้อมูลเก่าทับรูปใหม่
 */
export async function syncProjectMediaFromSiteAsset(
  key: string,
  url: string,
) {
  const coverMatch = key.match(/^project:([^:]+):cover$/);
  if (coverMatch) {
    const slug = coverMatch[1];
    await connectDB();
    const project = await Project.findOne({ slug });
    if (!project) return;

    project.coverUrl = url;
    if (Array.isArray(project.blocks) && project.blocks.length > 0) {
      project.blocks[0].imageUrl = url;
      project.markModified("blocks");
    }
    await project.save();
    return;
  }

  const galleryMatch = key.match(/^project:([^:]+):gallery:(\d+)$/);
  if (galleryMatch) {
    const slug = galleryMatch[1];
    const galleryIndex = Number(galleryMatch[2]);
    if (!Number.isFinite(galleryIndex) || galleryIndex < 0) return;

    await connectDB();
    const project = await Project.findOne({ slug });
    if (!project) return;

    // blocks[0] = ภาพปก, gallery:0 เริ่มที่ blocks[1]
    const blockIndex = galleryIndex + 1;
    if (Array.isArray(project.blocks) && project.blocks[blockIndex]) {
      project.blocks[blockIndex].imageUrl = url;
      project.markModified("blocks");
    }

    if (!Array.isArray(project.images)) project.images = [];
    if (project.images[galleryIndex]) {
      project.images[galleryIndex].url = url;
    } else {
      project.images[galleryIndex] = {
        url,
        alt: "",
        sortOrder: galleryIndex,
      };
    }
    project.markModified("images");
    await project.save();
  }
}
