"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CUSTOMER_STATUS_LABELS } from "@/lib/admin-docs";

type Props = {
  id?: string;
  initial?: {
    name: string;
    company: string;
    phone: string;
    email: string;
    address: string;
    status: string;
    jobDetails: string;
    notes: string;
  };
};

export function CustomerEditor({ id, initial }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const field =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch(id ? `/api/customers/${id}` : "/api/customers", {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.push("/admin/customers");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อลูกค้า *</span>
          <input name="name" required defaultValue={initial?.name} className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">บริษัท / โครงการ</span>
          <input name="company" defaultValue={initial?.company} className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">เบอร์โทร</span>
          <input name="phone" defaultValue={initial?.phone} className={field} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">อีเมล</span>
          <input name="email" type="email" defaultValue={initial?.email} className={field} />
        </label>
      </div>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">ที่อยู่</span>
        <input name="address" defaultValue={initial?.address} className={field} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">สถานะการติดต่อ</span>
        <select name="status" defaultValue={initial?.status || "new"} className={field}>
          {Object.entries(CUSTOMER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">รายละเอียดงาน</span>
        <textarea
          name="jobDetails"
          rows={3}
          defaultValue={initial?.jobDetails}
          className={field}
          placeholder="เช่น ติดตั้ง CCTV 16 จุด + ไม้กั้น 1 ชุด"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-[var(--muted)]">หมายเหตุ</span>
        <textarea name="notes" rows={2} defaultValue={initial?.notes} className={field} />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกลูกค้า"}
      </button>
    </form>
  );
}
