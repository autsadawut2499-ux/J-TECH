import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Customer, CUSTOMER_STATUSES } from "@/models/Customer";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();
  const customer = await Customer.findById(id);
  if (!customer) {
    return NextResponse.json({ error: "ไม่พบลูกค้า" }, { status: 404 });
  }

  if (body.name) customer.name = String(body.name);
  customer.company = String(body.company ?? customer.company);
  customer.phone = String(body.phone ?? customer.phone);
  customer.email = String(body.email ?? customer.email);
  customer.address = String(body.address ?? customer.address);
  customer.jobDetails = String(body.jobDetails ?? customer.jobDetails);
  customer.notes = String(body.notes ?? customer.notes);
  if (
    body.status &&
    CUSTOMER_STATUSES.includes(body.status as (typeof CUSTOMER_STATUSES)[number])
  ) {
    customer.status = body.status;
  }

  await customer.save();
  return NextResponse.json(customer);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  await Customer.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
