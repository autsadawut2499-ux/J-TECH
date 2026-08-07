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
import { Article } from "@/models/Article";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  await connectDB();
  const status = body.status === "published" ? "published" : "draft";
  const existing = await Article.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });
  }

  const blocks = Array.isArray(body.blocks)
    ? normalizeContentBlocks(body.blocks)
    : normalizeContentBlocks(existing.blocks);
  const content =
    String(body.content ?? "").trim() ||
    blocksToPlainText(blocks) ||
    existing.content;
  const coverUrl =
    String(body.coverUrl ?? "").trim() ||
    firstBlockImage(blocks) ||
    existing.coverUrl;

  const previousSlug = existing.slug;
  const nextSlug = body.slug ? slugify(String(body.slug)) : existing.slug;
  if (!nextSlug) {
    return NextResponse.json(
      { error: "ต้องมีรหัส URL (slug) ที่ใช้ได้" },
      { status: 400 },
    );
  }

  existing.title = String(body.title || existing.title);
  existing.slug = nextSlug;
  existing.excerpt = String(body.excerpt ?? existing.excerpt);
  existing.content = content;
  existing.coverUrl = coverUrl;
  existing.blocks = blocks;
  existing.status = status;
  if (status === "published" && !existing.publishedAt) {
    existing.publishedAt = new Date();
  }
  if (status === "draft") {
    existing.publishedAt = existing.publishedAt ?? null;
  }

  await existing.save();
  revalidatePublicSite({ blogSlug: nextSlug, scope: "blog" });
  if (previousSlug && previousSlug !== nextSlug) {
    revalidatePublicSite({ blogSlug: previousSlug, scope: "blog" });
  }
  return NextResponse.json(existing);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  const existing = await Article.findById(id).select("slug").lean();
  await Article.findByIdAndDelete(id);
  revalidatePublicSite({ blogSlug: existing?.slug, scope: "blog" });
  return NextResponse.json({ ok: true });
}
