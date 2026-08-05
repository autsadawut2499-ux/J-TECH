"use client";

import { useRouter } from "next/navigation";

export function DeleteAppointmentButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-md border border-red-300 px-2 py-1 text-xs text-red-600"
      onClick={async () => {
        if (!confirm("ลบนัดหมายนี้?")) return;
        await fetch(`/api/appointments/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      ลบ
    </button>
  );
}
