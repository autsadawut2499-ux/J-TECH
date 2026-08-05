import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  Appointment,
  APPOINTMENT_STATUSES,
  APPOINTMENT_TYPES,
} from "@/models/Appointment";

type Props = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  await connectDB();
  const item = await Appointment.findById(id);
  if (!item) {
    return NextResponse.json({ error: "ไม่พบนัดหมาย" }, { status: 404 });
  }

  if (body.title) item.title = String(body.title);
  item.customerName = String(body.customerName ?? item.customerName);
  item.customerId = String(body.customerId ?? item.customerId);
  item.phone = String(body.phone ?? item.phone);
  item.location = String(body.location ?? item.location);
  item.notes = String(body.notes ?? item.notes);
  if (body.startAt) item.startAt = new Date(body.startAt);
  if (body.endAt) item.endAt = new Date(body.endAt);
  if (
    body.type &&
    APPOINTMENT_TYPES.includes(body.type as (typeof APPOINTMENT_TYPES)[number])
  ) {
    item.type = body.type;
  }
  if (
    body.status &&
    APPOINTMENT_STATUSES.includes(
      body.status as (typeof APPOINTMENT_STATUSES)[number],
    )
  ) {
    item.status = body.status;
  }

  await item.save();
  return NextResponse.json(item);
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();
  await Appointment.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
