"use client";

import { useRouter } from "next/navigation";

export function DeletePackageButton({ id }: { id: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600"
      onClick={async () => {
        if (!confirm("ลบแพ็กเกจนี้?")) return;
        await fetch(`/api/packages/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      ลบ
    </button>
  );
}
