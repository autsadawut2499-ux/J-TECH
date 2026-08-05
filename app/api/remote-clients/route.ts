import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { normalizeAnydeskId } from "@/lib/anydesk";
import { connectDB } from "@/lib/mongodb";
import { RemoteClient } from "@/models/RemoteClient";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const clients = await RemoteClient.find()
    .sort({ sortOrder: 1, clientName: 1 })
    .lean();
  return NextResponse.json(clients);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const clientName = String(body.clientName || "").trim();
    const anydeskId = normalizeAnydeskId(String(body.anydeskId || ""));

    if (!clientName) {
      return NextResponse.json(
        { error: "ต้องระบุชื่อลูกค้า" },
        { status: 400 },
      );
    }
    if (!anydeskId) {
      return NextResponse.json(
        { error: "ต้องระบุ AnyDesk ID" },
        { status: 400 },
      );
    }

    await connectDB();
    const client = await RemoteClient.create({
      clientName,
      company: String(body.company || "").trim(),
      anydeskId,
      notes: String(body.notes || "").trim(),
      sortOrder: Number(body.sortOrder || 0),
    });

    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "บันทึกไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
