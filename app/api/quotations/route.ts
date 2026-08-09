import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { buildQuoteTotals, makeQuoteNumber } from "@/lib/quote-calc";
import { connectDB } from "@/lib/mongodb";
import { Lead } from "@/models/Lead";
import { QuoteItem } from "@/models/QuoteItem";
import { QuoteSettings } from "@/models/QuoteSettings";
import { Quotation } from "@/models/Quotation";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const quotes = await Quotation.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json(quotes);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.customer?.name || "").trim();
    const phone = String(body.customer?.phone || "").trim();
    if (!name || !phone) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อและเบอร์โทร" },
        { status: 400 },
      );
    }

    const selections = (body.selections || {}) as Record<string, number>;

    await connectDB();
    const [catalog, settings] = await Promise.all([
      QuoteItem.find({ active: true }).sort({ sortOrder: 1 }).lean(),
      QuoteSettings.findOne({ key: "default" }).lean(),
    ]);

    const vatPercent = settings?.vatPercent ?? 7;
    const totals = buildQuoteTotals(
      catalog.map((item) => ({
        itemKey: item.itemKey,
        category: item.category,
        name: item.name,
        description: item.description || "",
        unitPrice: item.unitPrice,
        unit: item.unit,
        minQty: item.minQty,
        maxQty: item.maxQty,
        step: item.step,
        defaultQty: item.defaultQty,
        allowQuantity: item.allowQuantity,
        selection: item.selection,
        active: item.active,
        sortOrder: item.sortOrder,
      })),
      selections,
      vatPercent,
    );

    if (!totals.lines.length) {
      return NextResponse.json(
        { error: "กรุณาเลือกรายการอย่างน้อย 1 รายการ" },
        { status: 400 },
      );
    }

    const quoteNumber = makeQuoteNumber(settings?.quotePrefix || "JTQ");
    const customer = {
      name,
      company: String(body.customer?.company || ""),
      phone,
      email: String(body.customer?.email || ""),
      address: String(body.customer?.address || ""),
    };

    const quotation = await Quotation.create({
      quoteNumber,
      customer,
      lines: totals.lines,
      subtotal: totals.subtotal,
      vatPercent: totals.vatPercent,
      vatAmount: totals.vatAmount,
      grandTotal: totals.grandTotal,
      notes: String(body.notes || ""),
      status: "new",
      source: "quote-generator",
    });

    await Lead.create({
      name,
      phone,
      email: customer.email,
      address: customer.address,
      message: `ใบเสนอราคา ${quoteNumber} · รวม ${totals.grandTotal.toLocaleString("th-TH")} บาท · ${customer.company || "-"}`,
      source: "quote-generator",
      status: "new",
    });

    return NextResponse.json(
      {
        id: quotation._id,
        quoteNumber: quotation.quoteNumber,
        ...totals,
        customer,
        validityDays: settings?.validityDays ?? 30,
        company: {
          name:
            settings?.issuerName ||
            settings?.companyName ||
            "บริษัท เจที แอบโซลูท จำกัด",
          address: settings?.companyAddress || "",
          taxId: settings?.companyTaxId || "",
          phone: settings?.companyPhone || "",
          email: settings?.companyEmail || "",
        },
        footerNote: settings?.footerNote || "",
        bankName: settings?.bankName || "",
        bankAccountName:
          settings?.bankAccountName || settings?.companyName || "",
        bankAccountNumber: settings?.bankAccountNumber || "",
        createdAt: quotation.createdAt,
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "สร้างใบเสนอราคาไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
