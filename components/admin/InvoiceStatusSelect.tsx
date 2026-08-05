"use client";

import { useRouter } from "next/navigation";
import { INVOICE_STATUS_LABELS } from "@/lib/admin-docs";

export function InvoiceStatusSelect({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const router = useRouter();
  return (
    <select
      defaultValue={status}
      className="rounded-md border border-[var(--line)] bg-white px-2 py-1 text-xs"
      onChange={async (e) => {
        await fetch(`/api/invoices/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: e.target.value }),
        });
        router.refresh();
      }}
    >
      {Object.entries(INVOICE_STATUS_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  );
}
