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

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const articles = await Article.find()
    .select("slug title excerpt coverUrl published updatedAt createdAt")
    .sort({ updatedAt: -1 })
    .limit(200)
    .lean();
  return NextResponse.json(articles);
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
      return NextResponse.json({ error: "ต้องมีชื่อบทความ" }, { status: 400 });
    }

    await connectDB();
    const slug = body.slug ? slugify(String(body.slug)) : slugify(title);
    const status = body.status === "published" ? "published" : "draft";
    const blocks = normalizeContentBlocks(body.blocks);
    const content =
      String(body.content || "").trim() || blocksToPlainText(blocks);
    const coverUrl =
      String(body.coverUrl || "").trim() || firstBlockImage(blocks);

    if (!slug) {
      return NextResponse.json(
        { error: "ต้องมีรหัส URL (slug) ที่ใช้ได้" },
        { status: 400 },
      );
    }

    const article = await Article.create({
      title,
      slug,
      excerpt: String(body.excerpt || ""),
      content,
      coverUrl,
      blocks,
      status,
      publishedAt: status === "published" ? new Date() : null,
    });

    revalidatePublicSite({ blogSlug: slug, scope: "blog" });
    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างบทความไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
