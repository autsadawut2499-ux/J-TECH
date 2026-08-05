"use client";

import { FormEvent, useState } from "react";

type ContactFormProps = {
  source?: string;
};

export function ContactForm({ source = "landing" }: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          address: data.get("address"),
          phone: data.get("phone"),
          message: data.get("message"),
          source,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "ส่งข้อมูลไม่สำเร็จ");
      }

      form.reset();
      setStatus("ok");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    }
  }

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2.5 text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">ชื่อ*</span>
        <input name="name" required className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">ที่อยู่ / สถานที่หน้างาน*</span>
        <input name="address" required className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">เบอร์ติดต่อกลับ*</span>
        <input name="phone" required className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">รายละเอียดสั้นๆ (ถ้ามี)</span>
        <textarea name="message" rows={3} className={fieldClass} />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-primary w-full rounded-lg px-5 py-3 font-semibold transition disabled:opacity-60"
      >
        {status === "loading" ? "กำลังส่ง..." : "ส่งข้อมูลติดต่อ"}
      </button>
      {status === "ok" && (
        <p className="text-sm text-[var(--blue)]">
          ส่งข้อมูลสำเร็จ ทีมงานจะติดต่อกลับโดยเร็ว
        </p>
      )}
      {status === "error" && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
