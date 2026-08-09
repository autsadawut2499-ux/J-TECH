import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Lead } from "@/models/Lead";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const address = String(body.address || "").trim();
    const message = String(body.message || "").trim();
    const source = String(body.source || "website").trim();

    if (!name || !phone) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อและเบอร์โทร" },
        { status: 400 },
      );
    }

    await connectDB();
    await Lead.create({
      name,
      phone,
      email,
      address,
      message,
      source: source || "website",
      status: "new",
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อมูลได้" },
      { status: 500 },
    );
  }
}
