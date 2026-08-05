import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const customers = await Customer.find().sort({ updatedAt: -1 }).lean();
  return NextResponse.json(customers);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "ต้องมีชื่อลูกค้า" }, { status: 400 });
    }

    await connectDB();
    const customer = await Customer.create({
      name,
      company: String(body.company || ""),
      phone: String(body.phone || ""),
      email: String(body.email || ""),
      address: String(body.address || ""),
      status: body.status || "new",
      jobDetails: String(body.jobDetails || ""),
      notes: String(body.notes || ""),
      source: String(body.source || "admin"),
    });

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างลูกค้าไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
