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
import {
  clearPortfolioSlugRemoved,
  markPortfolioSlugRemoved,
} from "@/lib/ensure-portfolio";
import { syncSiteAssetCoverFromProject } from "@/lib/sync-site-asset-cover";
import { Project } from "@/models/Project";
import { SiteAsset } from "@/models/SiteAsset";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();

  const existing = await Project.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบโครงการ" }, { status: 404 });
  }

  const previousSlug = existing.slug;
  const blocks = Array.isArray(body.blocks)
    ? normalizeContentBlocks(body.blocks)
    : normalizeContentBlocks(existing.blocks);
  const bodyText =
    String(body.body ?? "").trim() ||
    blocksToPlainText(blocks) ||
    existing.body;
  const coverUrl =
    String(body.coverUrl ?? "").trim() ||
    firstBlockImage(blocks) ||
    existing.coverUrl;

  existing.title = String(body.title || existing.title);
  existing.slug = body.slug ? slugify(String(body.slug)) : existing.slug;
  existing.summary = String(body.summary ?? existing.summary);
  existing.body = bodyText;
  existing.coverUrl = coverUrl;
  existing.stats = String(body.stats ?? existing.stats);
  existing.highlight = String(
    body.highlight ?? existing.highlight ?? existing.stats,
  );
  existing.sortOrder = Number(body.sortOrder ?? existing.sortOrder);
  existing.blocks = blocks;
  if (Array.isArray(body.images)) existing.images = body.images;

  await existing.save();

  if (previousSlug !== existing.slug) {
    await SiteAsset.deleteOne({ key: `project:${previousSlug}:cover` });
    await markPortfolioSlugRemoved(previousSlug);
  }
  await clearPortfolioSlugRemoved(existing.slug);

  await syncSiteAssetCoverFromProject({
    slug: existing.slug,
    title: existing.title,
    coverUrl: existing.coverUrl,
    sortOrder: existing.sortOrder,
  });
  revalidatePublicSite({ scope: "projects" });

  return NextResponse.json(existing);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  const existing = await Project.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบโครงการ" }, { status: 404 });
  }

  await SiteAsset.deleteOne({ key: `project:${existing.slug}:cover` });
  await markPortfolioSlugRemoved(existing.slug);
  await Project.findByIdAndDelete(id);
  revalidatePublicSite({ scope: "projects" });

  return NextResponse.json({ ok: true });
}
