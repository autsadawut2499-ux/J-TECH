import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { compressAndSaveImage, normalizeUploadFolder } from "@/lib/image";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "ต้องส่งไฟล์แบบ multipart/form-data" },
        { status: 400 },
      );
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "อ่านไฟล์อัปโหลดไม่สำเร็จ — ลองไฟล์ขนาดเล็กลง" },
        { status: 400 },
      );
    }

    const file = form.get("file");
    const folder = normalizeUploadFolder(String(form.get("folder") || "media"));

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพ" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!buffer.length) {
      return NextResponse.json({ error: "ไฟล์ว่างเปล่า" }, { status: 400 });
    }

    const result = await compressAndSaveImage(buffer, folder);
    return NextResponse.json(
      {
        url: result.url,
        size: result.size,
        ok: true,
      },
      { status: 200 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ";
    console.error("[upload]", error);
    return NextResponse.json({ error: message, ok: false }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "ใช้ POST เพื่ออัปโหลดรูป", ok: false },
    { status: 405 },
  );
}
