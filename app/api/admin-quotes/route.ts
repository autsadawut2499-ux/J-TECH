import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { makeDocNumber } from "@/lib/admin-docs";
import { connectDB } from "@/lib/mongodb";
import { Quotation } from "@/models/Quotation";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const quotes = await Quotation.find().sort({ createdAt: -1 }).limit(200).lean();
  return NextResponse.json(quotes);
}

function parseQuoteDate(value: unknown): Date {
  if (!value) return new Date();
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const name = String(body.customerName || body.customer?.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "ต้องมีชื่อลูกค้า" }, { status: 400 });
    }

    const rawLines = Array.isArray(body.lines) ? body.lines : [];

    type QuoteLinePayload = {
      itemKey: string;
      category: string;
      name: string;
      unit: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    };

    const lines: QuoteLinePayload[] = rawLines
      .map((raw: Record<string, unknown>, index: number): QuoteLinePayload => {
        const lineName = String(raw.name || "").trim();
        const quantity = Math.max(0, Number(raw.quantity) || 0);
        const unitPrice = Math.max(0, Number(raw.unitPrice) || 0);
        return {
          itemKey: String(raw.itemKey || `manual-${index}`),
          category: String(raw.category || "manual"),
          name: lineName,
          unit: String(raw.unit || "รายการ"),
          quantity,
          unitPrice,
          lineTotal: quantity * unitPrice,
        };
      })
      .filter((line: QuoteLinePayload) => line.name && line.quantity > 0);

    if (!lines.length) {
      return NextResponse.json(
        { error: "ต้องมีรายการอย่างน้อย 1 รายการ" },
        { status: 400 },
      );
    }

    const subtotal = lines.reduce(
      (sum: number, line: QuoteLinePayload) => sum + line.lineTotal,
      0,
    );
    const withholdingTax = Math.max(0, Number(body.withholdingTax) || 0);
    const amountDue = Math.max(0, subtotal - withholdingTax);
    const source = String(body.source || "admin");
    const quoteDate = parseQuoteDate(body.quoteDate);

    await connectDB();
    const quote = await Quotation.create({
      quoteNumber: makeDocNumber("JTQ"),
      customer: {
        name,
        company: String(body.company || body.customer?.company || ""),
        phone: String(body.phone || body.customer?.phone || ""),
        email: String(body.email || body.customer?.email || ""),
        address: String(body.address || body.customer?.address || ""),
        taxId: String(body.customerTaxId || body.customer?.taxId || ""),
      },
      lines,
      subtotal,
      vatPercent: 0,
      vatAmount: 0,
      grandTotal: subtotal,
      withholdingTax,
      amountDue,
      jobName: String(body.jobName || ""),
      notes: String(body.notes || ""),
      terms: String(body.terms || ""),
      quoteDate,
      status: body.status || "new",
      source,
    });

    return NextResponse.json(quote, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างใบเสนอราคาไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
