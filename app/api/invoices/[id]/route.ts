import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Invoice, INVOICE_STATUSES } from "@/models/Invoice";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();
  const invoice = await Invoice.findById(id);
  if (!invoice) {
    return NextResponse.json({ error: "ไม่พบเอกสาร" }, { status: 404 });
  }

  if (
    body.status &&
    INVOICE_STATUSES.includes(body.status as (typeof INVOICE_STATUSES)[number])
  ) {
    invoice.status = body.status;
  }
  if (typeof body.notes === "string") invoice.notes = body.notes;
  await invoice.save();
  return NextResponse.json(invoice);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  await Invoice.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
