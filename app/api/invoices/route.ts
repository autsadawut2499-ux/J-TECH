import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { calcDocTotals, makeDocNumber } from "@/lib/admin-docs";
import { connectDB } from "@/lib/mongodb";
import { Invoice, INVOICE_TYPES } from "@/models/Invoice";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const invoices = await Invoice.find().sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json(invoices);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    if (!customerName) {
      return NextResponse.json({ error: "ต้องมีชื่อลูกค้า" }, { status: 400 });
    }

    const docType = INVOICE_TYPES.includes(
      body.docType as (typeof INVOICE_TYPES)[number],
    )
      ? body.docType
      : "invoice";
    const prefix =
      docType === "receipt" ? "RCP" : docType === "delivery" ? "DLV" : "INV";

    const vatPercent = Number(body.vatPercent ?? 7);
    const totals = calcDocTotals(
      Array.isArray(body.lines) ? body.lines : [],
      vatPercent,
    );
    if (!totals.lines.length) {
      return NextResponse.json(
        { error: "ต้องมีรายการอย่างน้อย 1 รายการ" },
        { status: 400 },
      );
    }

    await connectDB();
    const invoice = await Invoice.create({
      docNumber: makeDocNumber(prefix),
      docType,
      status: body.status || "issued",
      customerName,
      company: String(body.company || ""),
      phone: String(body.phone || ""),
      email: String(body.email || ""),
      address: String(body.address || ""),
      lines: totals.lines,
      subtotal: totals.subtotal,
      vatPercent: totals.vatPercent,
      vatAmount: totals.vatAmount,
      grandTotal: totals.grandTotal,
      notes: String(body.notes || ""),
      relatedQuoteNumber: String(body.relatedQuoteNumber || ""),
      issueDate: body.issueDate ? new Date(body.issueDate) : new Date(),
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างเอกสารไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
