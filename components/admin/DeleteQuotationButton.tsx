"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  id: string;
  quoteNumber?: string;
};

export function DeleteQuotationButton({ id, quoteNumber }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 disabled:opacity-60"
      onClick={async () => {
        const label = quoteNumber ? `ใบเสนอราคา ${quoteNumber}` : "ใบเสนอราคานี้";
        if (
          !confirm(
            `ต้องการลบ${label} หรือไม่?\n\nAre you sure you want to delete this quotation?\nการลบจะไม่สามารถกู้คืนได้`,
          )
        ) {
          return;
        }

        setLoading(true);
        try {
          const res = await fetch(`/api/quotations/${id}`, { method: "DELETE" });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || "ลบใบเสนอราคาไม่สำเร็จ");
          }
          router.refresh();
        } catch (error) {
          alert(error instanceof Error ? error.message : "ลบไม่สำเร็จ");
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? "กำลังลบ..." : "ลบใบเสนอราคา"}
    </button>
  );
}
