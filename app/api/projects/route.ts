import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  blocksToPlainText,
  firstBlockImage,
  normalizeContentBlocks,
} from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { slugify } from "@/lib/slug";
import { clearPortfolioSlugRemoved } from "@/lib/ensure-portfolio";
import { syncSiteAssetCoverFromProject } from "@/lib/sync-site-asset-cover";
import { Project } from "@/models/Project";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const projects = await Project.find()
    .select(
      "slug title summary stats highlight coverUrl sortOrder createdAt updatedAt",
    )
    .sort({ sortOrder: 1 })
    .limit(200)
    .lean();
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "ต้องมีชื่อโครงการ" }, { status: 400 });
    }

    await connectDB();
    const blocks = normalizeContentBlocks(body.blocks);
    const bodyText =
      String(body.body || "").trim() || blocksToPlainText(blocks);
    const coverUrl =
      String(body.coverUrl || "").trim() || firstBlockImage(blocks);
    const slug = body.slug ? slugify(String(body.slug)) : slugify(title);
    const sortOrder = Number(body.sortOrder || 0);

    const project = await Project.create({
      title,
      slug,
      summary: String(body.summary || ""),
      body: bodyText,
      coverUrl,
      stats: String(body.stats || ""),
      highlight: String(body.highlight || body.stats || ""),
      images: Array.isArray(body.images) ? body.images : [],
      blocks,
      sortOrder,
    });

    await clearPortfolioSlugRemoved(project.slug);
    await syncSiteAssetCoverFromProject({
      slug: project.slug,
      title: project.title,
      coverUrl: project.coverUrl,
      sortOrder: project.sortOrder,
    });
    revalidatePublicSite({ scope: "projects" });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างโครงการไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
