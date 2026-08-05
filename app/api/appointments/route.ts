import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  Appointment,
  APPOINTMENT_CUSTOMER_CATEGORIES,
} from "@/models/Appointment";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const items = await Appointment.find().sort({ startAt: 1 }).lean();
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const startAt = body.startAt ? new Date(body.startAt) : null;
    if (!title || !startAt || Number.isNaN(startAt.getTime())) {
      return NextResponse.json(
        { error: "ต้องมีหัวข้อและวันเวลานัดหมาย" },
        { status: 400 },
      );
    }

    const categoryRaw = String(body.customerCategory || "").trim();
    const customerCategory = (
      APPOINTMENT_CUSTOMER_CATEGORIES as readonly string[]
    ).includes(categoryRaw)
      ? categoryRaw
      : undefined;

    await connectDB();
    const item = await Appointment.create({
      title,
      customerName: String(body.customerName || ""),
      customerId: String(body.customerId || ""),
      phone: String(body.phone || ""),
      ...(customerCategory ? { customerCategory } : {}),
      type: body.type || "meeting",
      status: body.status || "scheduled",
      startAt,
      endAt: body.endAt ? new Date(body.endAt) : undefined,
      location: String(body.location || ""),
      notes: String(body.notes || ""),
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างนัดหมายไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
