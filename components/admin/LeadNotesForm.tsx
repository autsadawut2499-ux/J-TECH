"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LeadNotesForm({
  id,
  notes,
}: {
  id: string;
  notes?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(notes || "");
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="mt-2 flex flex-col gap-1.5"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
          await fetch(`/api/leads/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notes: value }),
          });
          router.refresh();
        } finally {
          setSaving(false);
        }
      }}
    >
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={2}
        placeholder="บันทึกภายใน (เช่น นัดโทรกลับ / สนใจแพ็กเกจ)"
        className="w-full rounded-md border border-[var(--line)] bg-[var(--panel-soft)] px-2 py-1.5 text-xs outline-none focus:border-[var(--blue)]"
      />
      <button
        type="submit"
        disabled={saving}
        className="self-start rounded-md border border-[var(--line)] px-2 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-60"
      >
        {saving ? "บันทึก..." : "บันทึกโน้ต"}
      </button>
    </form>
  );
}
