"use client";

import { useRouter } from "next/navigation";

export function DeleteCustomerButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-md border border-red-300 px-2 py-1 text-xs text-red-600"
      onClick={async () => {
        if (!confirm("ลบลูกค้านี้?")) return;
        await fetch(`/api/customers/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      ลบ
    </button>
  );
}
