import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminQuoteViewer } from "@/components/admin/AdminQuoteViewer";
import type { QuoteDocumentData } from "@/components/quote/QuoteDocument";
import { connectDB } from "@/lib/mongodb";
import { getQuoteCatalog } from "@/lib/quote-data";
import { Quotation, type IQuotationLine } from "@/models/Quotation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function AdminQuoteDetailPage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const [quote, { settings }] = await Promise.all([
    Quotation.findById(id).lean(),
    getQuoteCatalog(),
  ]);
  if (!quote) notFound();

  const quoteDate = quote.quoteDate || quote.createdAt;
  const issuerName =
    settings.issuerName?.trim() || settings.companyName || "JT Absolute";
  const subtotal = quote.subtotal || quote.grandTotal || 0;
  const withholdingTax = quote.withholdingTax || 0;
  const amountDue =
    quote.amountDue != null
      ? quote.amountDue
      : Math.max(0, subtotal - withholdingTax);

  const data: QuoteDocumentData = {
    quoteNumber: quote.quoteNumber,
    createdAt: new Date(quoteDate).toISOString(),
    validityDays: settings.validityDays ?? 30,
    jobName: quote.jobName || quote.customer?.company || "",
    customer: {
      name: quote.customer?.name || "",
      company: quote.customer?.company || "",
      phone: quote.customer?.phone || "",
      email: quote.customer?.email || "",
      address: quote.customer?.address || "",
      taxId: quote.customer?.taxId || "",
    },
    company: {
      name: issuerName,
      address: settings.companyAddress,
      taxId: settings.companyTaxId,
      phone: settings.companyPhone,
      email: settings.companyEmail,
    },
    lines: ((quote.lines || []) as IQuotationLine[]).map((line) => ({
      itemKey: line.itemKey,
      category: line.category || "manual",
      name: line.name,
      unit: line.unit,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineTotal: line.lineTotal,
    })),
    subtotal,
    vatPercent: quote.vatPercent || 0,
    vatAmount: quote.vatAmount || 0,
    grandTotal: subtotal,
    withholdingTax,
    amountDue,
    bankName: settings.bankName || "",
    bankAccountName: settings.bankAccountName || issuerName,
    bankAccountNumber: settings.bankAccountNumber || "",
    footerNote: settings.footerNote || "",
    notes: quote.notes || "",
    terms: quote.terms || "",
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-sm font-medium text-[var(--orange)]">
            ใบเสนอราคา
          </p>
          <h1 className="mt-1 text-3xl font-bold">{quote.quoteNumber}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {quote.customer?.name}
            {quote.customer?.company ? ` · ${quote.customer.company}` : ""}
          </p>
        </div>
        <Link
          href="/admin/quotes"
          className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm text-[var(--muted)]"
        >
          ← กลับรายการ
        </Link>
      </div>

      <AdminQuoteViewer data={data} />
    </div>
  );
}
