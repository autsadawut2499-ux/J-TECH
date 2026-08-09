"use client";

import { useRouter } from "next/navigation";

export function DeleteLeadButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-md border border-red-300 px-2 py-1 text-xs text-red-600"
      onClick={async () => {
        if (!confirm("ลบรายการลูกค้าสนใจนี้?")) return;
        await fetch(`/api/leads/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      ลบ
    </button>
  );
}
