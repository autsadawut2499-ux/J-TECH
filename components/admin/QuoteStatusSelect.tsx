"use client";

import { useRouter } from "next/navigation";

export function QuoteStatusSelect({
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
        await fetch(`/api/quotations/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: e.target.value }),
        });
        router.refresh();
      }}
    >
      <option value="new">ใหม่</option>
      <option value="contacted">ติดต่อแล้ว</option>
      <option value="won">ปิดการขาย</option>
      <option value="lost">ยกเลิก</option>
    </select>
  );
}
