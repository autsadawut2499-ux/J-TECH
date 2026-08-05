import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { normalizeAnydeskId } from "@/lib/anydesk";
import { connectDB } from "@/lib/mongodb";
import { RemoteClient } from "@/models/RemoteClient";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();

  const client = await RemoteClient.findById(id);
  if (!client) {
    return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
  }

  const clientName = String(body.clientName ?? client.clientName).trim();
  const anydeskId = normalizeAnydeskId(
    String(body.anydeskId ?? client.anydeskId),
  );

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

  client.clientName = clientName;
  client.company = String(body.company ?? client.company).trim();
  client.anydeskId = anydeskId;
  client.notes = String(body.notes ?? client.notes).trim();
  if (body.sortOrder !== undefined) {
    client.sortOrder = Number(body.sortOrder || 0);
  }

  await client.save();
  return NextResponse.json(client);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  const deleted = await RemoteClient.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
