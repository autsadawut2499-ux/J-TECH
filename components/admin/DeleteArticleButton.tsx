"use client";

import { useRouter } from "next/navigation";

export function DeleteArticleButton({ id }: { id: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600"
      onClick={async () => {
        if (!confirm("ลบบทความนี้?")) return;
        await fetch(`/api/articles/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      ลบ
    </button>
  );
}
