"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ConvertLeadButton({
  id,
  customerId,
}: {
  id: string;
  customerId?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (customerId) {
    return (
      <a
        href={`/admin/customers/${customerId}`}
        className="rounded-md border border-[var(--line)] px-2 py-1 text-xs text-[var(--blue)]"
      >
        ดูลูกค้า
      </a>
    );
  }

  return (
    <button
      type="button"
      disabled={loading}
      className="rounded-md border border-[var(--orange)]/40 px-2 py-1 text-xs font-medium text-[var(--orange)] disabled:opacity-60"
      onClick={async () => {
        if (!confirm("แปลงเป็นลูกค้าในระบบ CRM?")) return;
        setLoading(true);
        try {
          const res = await fetch(`/api/leads/${id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "convert" }),
          });
          const body = await res.json().catch(() => ({}));
          if (!res.ok) {
            alert(body.error || "แปลงไม่สำเร็จ");
            return;
          }
          if (body.customerId) {
            router.push(`/admin/customers/${body.customerId}`);
            router.refresh();
            return;
          }
          router.refresh();
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? "กำลังแปลง..." : "เป็นลูกค้า"}
    </button>
  );
}
