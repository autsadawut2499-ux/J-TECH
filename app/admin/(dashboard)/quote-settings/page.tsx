import { QuoteSettingsForm } from "@/components/admin/QuoteSettingsForm";
import { defaultQuoteSettings } from "@/lib/quote-defaults";
import { connectDB } from "@/lib/mongodb";
import { QuoteSettings } from "@/models/QuoteSettings";

export const dynamic = "force-dynamic";

export default async function QuoteSettingsPage() {
  await connectDB();
  let settings = await QuoteSettings.findOne({ key: "default" }).lean();
  if (!settings) {
    await QuoteSettings.create(defaultQuoteSettings);
    settings = await QuoteSettings.findOne({ key: "default" }).lean();
  }

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">ตั้งค่าเว็บไซต์</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        ปุ่มติดต่อลอย (โทร / LINE) · ข้อมูลบริษัท · ใบเสนอราคา
      </p>
      <QuoteSettingsForm
        initial={{
          vatPercent: settings?.vatPercent ?? 7,
          companyName:
            settings?.companyName || defaultQuoteSettings.companyName,
          companyAddress: settings?.companyAddress || "",
          companyTaxId: settings?.companyTaxId || "",
          companyPhone: settings?.companyPhone || "",
          companyEmail: settings?.companyEmail || "",
          mainEmail: settings?.mainEmail || defaultQuoteSettings.mainEmail,
          salesEmail: settings?.salesEmail || defaultQuoteSettings.salesEmail,
          supportEmail:
            settings?.supportEmail || defaultQuoteSettings.supportEmail,
          issuerName:
            settings?.issuerName ||
            settings?.companyName ||
            defaultQuoteSettings.issuerName,
          bankName: settings?.bankName || "",
          bankAccountName:
            settings?.bankAccountName ||
            settings?.companyName ||
            defaultQuoteSettings.bankAccountName,
          bankAccountNumber: settings?.bankAccountNumber || "",
          floatingContactPhone:
            settings?.floatingContactPhone ||
            settings?.companyPhone ||
            defaultQuoteSettings.floatingContactPhone,
          lineOfficialUrl:
            settings?.lineOfficialUrl ||
            defaultQuoteSettings.lineOfficialUrl,
          quotePrefix: settings?.quotePrefix || "JTQ",
          validityDays: settings?.validityDays ?? 30,
          footerNote: settings?.footerNote || "",
          introNote: settings?.introNote || "",
        }}
      />
    </div>
  );
}
