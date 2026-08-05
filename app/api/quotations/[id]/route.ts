import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Quotation } from "@/models/Quotation";

type Props = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  const quote = await Quotation.findById(id).lean();
  if (!quote) {
    return NextResponse.json({ error: "ไม่พบใบเสนอราคา" }, { status: 404 });
  }
  return NextResponse.json(quote);
}

export async function PATCH(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();

  const quote = await Quotation.findById(id);
  if (!quote) {
    return NextResponse.json({ error: "ไม่พบใบเสนอราคา" }, { status: 404 });
  }

  if (body.status) quote.status = body.status;
  if (typeof body.notes === "string") quote.notes = body.notes;
  await quote.save();
  return NextResponse.json(quote);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  const deleted = await Quotation.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "ไม่พบใบเสนอราคา" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
