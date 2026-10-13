import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { defaultQuoteSettings } from "@/lib/quote-defaults";
import { connectDB } from "@/lib/mongodb";
import { revalidatePublicSite } from "@/lib/revalidate-site";
import { normalizeLineUrl } from "@/lib/site-contact";
import { QuoteSettings } from "@/models/QuoteSettings";

async function getOrCreateSettings() {
  await connectDB();
  let settings = await QuoteSettings.findOne({ key: "default" });
  if (!settings) {
    settings = await QuoteSettings.create(defaultQuoteSettings);
  }
  return settings;
}

export async function GET() {
  try {
    const settings = await getOrCreateSettings();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json(defaultQuoteSettings);
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    await connectDB();
    const settings = await QuoteSettings.findOneAndUpdate(
      { key: "default" },
      {
        vatPercent: Number(body.vatPercent ?? 7),
        companyName: String(body.companyName || defaultQuoteSettings.companyName),
        companyAddress: String(body.companyAddress || ""),
        companyTaxId: String(body.companyTaxId || ""),
        companyPhone: String(body.companyPhone || ""),
        companyEmail: String(body.companyEmail || ""),
        mainEmail: String(body.mainEmail || defaultQuoteSettings.mainEmail),
        salesEmail: String(body.salesEmail || defaultQuoteSettings.salesEmail),
        supportEmail: String(body.supportEmail || defaultQuoteSettings.supportEmail),
        issuerName: String(body.issuerName || body.companyName || ""),
        bankName: String(body.bankName || ""),
        bankAccountName: String(body.bankAccountName || ""),
        bankAccountNumber: String(body.bankAccountNumber || ""),
        floatingContactPhone: String(body.floatingContactPhone || ""),
        lineOfficialUrl: normalizeLineUrl(String(body.lineOfficialUrl || "")),
        quotePrefix: String(body.quotePrefix || "JTQ"),
        validityDays: Number(body.validityDays ?? 30),
        footerNote: String(body.footerNote || ""),
        introNote: String(body.introNote || ""),
      },
      { upsert: true, new: true },
    );
    revalidatePublicSite({ scope: "quote" });
    return NextResponse.json(settings);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "บันทึกการตั้งค่าไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
