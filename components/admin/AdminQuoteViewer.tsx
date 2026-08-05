"use client";

import { useState } from "react";
import {
  QuoteDocument,
  type QuoteDocumentData,
} from "@/components/quote/QuoteDocument";
import { downloadQuotePdf, printQuoteDocument } from "@/lib/quote-export";

export function AdminQuoteViewer({ data }: { data: QuoteDocumentData }) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function onExport() {
    setExporting(true);
    setError("");
    try {
      await downloadQuotePdf(data.quoteNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ส่งออก PDF ไม่สำเร็จ");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 print:hidden">
        <button
          type="button"
          onClick={() => printQuoteDocument()}
          className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-semibold"
        >
          พิมพ์
        </button>
        <button
          type="button"
          disabled={exporting}
          onClick={() => void onExport()}
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {exporting ? "กำลังส่งออก..." : "Export PDF"}
        </button>
      </div>
      {error ? <p className="text-sm text-red-600 print:hidden">{error}</p> : null}
      <QuoteDocument data={data} />
    </div>
  );
}
