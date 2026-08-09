import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";
import { Lead, LEAD_STATUSES } from "@/models/Lead";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();
  const lead = await Lead.findById(id);
  if (!lead) {
    return NextResponse.json({ error: "ไม่พบข้อมูลลูกค้าสนใจ" }, { status: 404 });
  }

  if (typeof body.notes === "string") {
    lead.notes = body.notes;
  }
  if (
    body.status &&
    LEAD_STATUSES.includes(body.status as (typeof LEAD_STATUSES)[number])
  ) {
    lead.status = body.status;
  }

  await lead.save();
  return NextResponse.json(lead);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  await Lead.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}

/** แปลง Lead → Customer แล้วอัปเดตสถานะเป็น converted */
export async function POST(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const action = String(body?.action || "");

  if (action !== "convert") {
    return NextResponse.json({ error: "ไม่รองรับคำขอนี้" }, { status: 400 });
  }

  await connectDB();
  const lead = await Lead.findById(id);
  if (!lead) {
    return NextResponse.json({ error: "ไม่พบข้อมูลลูกค้าสนใจ" }, { status: 404 });
  }

  if (lead.convertedCustomerId) {
    return NextResponse.json({
      ok: true,
      customerId: lead.convertedCustomerId,
      alreadyConverted: true,
    });
  }

  const customer = await Customer.create({
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    address: lead.address,
    jobDetails: lead.message,
    notes: lead.notes,
    source: `lead:${lead.source || "website"}`,
    status: "new",
  });

  lead.status = "converted";
  lead.convertedCustomerId = String(customer._id);
  await lead.save();

  return NextResponse.json({
    ok: true,
    customerId: String(customer._id),
  });
}
