"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteProjectButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 disabled:opacity-60"
      onClick={async () => {
        if (!confirm("ลบโครงการนี้จากหน้าเว็บ?")) return;
        setLoading(true);
        try {
          const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || "ลบไม่สำเร็จ");
          }
          router.refresh();
        } catch (error) {
          alert(error instanceof Error ? error.message : "ลบไม่สำเร็จ");
        } finally {
          setLoading(false);
        }
      }}
    >
      {loading ? "กำลังลบ..." : "ลบ"}
    </button>
  );
}
