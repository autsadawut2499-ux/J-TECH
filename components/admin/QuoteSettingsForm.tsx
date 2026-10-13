"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  initial: {
    vatPercent: number;
    companyName: string;
    companyAddress: string;
    companyTaxId: string;
    companyPhone: string;
    companyEmail: string;
    mainEmail: string;
    salesEmail: string;
    supportEmail: string;
    issuerName?: string;
    bankName?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    floatingContactPhone?: string;
    lineOfficialUrl?: string;
    quotePrefix: string;
    validityDays: number;
    footerNote: string;
    introNote: string;
  };
};

export function QuoteSettingsForm({ initial }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/quote-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          vatPercent: Number(payload.vatPercent),
          validityDays: Number(payload.validityDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setMessage("บันทึกการตั้งค่าแล้ว");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-4">
      <section
        id="floating-contact"
        className="space-y-4 rounded-xl border-2 border-[var(--orange)]/40 bg-white p-4 shadow-sm sm:p-5"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--orange)]">
            Floating Contact Button
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
            ปุ่มติดต่อลอย (มุมจอ)
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            ตั้งค่าปุ่มลอยมุมขวาล่างของเว็บไซต์ — กดโทรออกและเปิดแชท LINE ได้จริงหลังบันทึก
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-[var(--foreground)]">
              เบอร์โทรศัพท์ (ปุ่ม “โทรหาเรา”)
            </span>
            <input
              name="floatingContactPhone"
              type="tel"
              placeholder="เช่น 084-1906030"
              defaultValue={
                initial.floatingContactPhone || initial.companyPhone || ""
              }
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-[var(--muted)]">
              เมื่อลูกค้ากดปุ่ม จะเปิดโทรด้วย tel: ตามเบอร์นี้
            </span>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-[var(--foreground)]">
              ลิงก์ LINE Official (ปุ่ม “Line Official”)
            </span>
            <input
              name="lineOfficialUrl"
              type="text"
              placeholder="เช่น https://line.me/R/ti/p/@JTABSOLUTE หรือ @JTABSOLUTE"
              defaultValue={initial.lineOfficialUrl || ""}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-[var(--muted)]">
              ใส่ URL เต็ม หรือใส่แค่ Line ID (@ชื่อ) — กดแล้วเด้งไปหน้าแชท LINE
            </span>
          </label>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ภาษีมูลค่าเพิ่ม (%)</span>
          <input
            name="vatPercent"
            type="number"
            step="0.01"
            defaultValue={initial.vatPercent}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">อายุใบเสนอราคา (วัน)</span>
          <input
            name="validityDays"
            type="number"
            defaultValue={initial.validityDays}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">ชื่อบริษัทบนใบเสนอราคา</span>
        <input
          name="companyName"
          defaultValue={initial.companyName}
          className={fieldClass}
        />
      </label>
      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">ผู้ออกใบ (ชื่อที่แสดงบนเอกสาร)</span>
        <input
          name="issuerName"
          defaultValue={initial.issuerName || initial.companyName}
          className={fieldClass}
        />
      </label>
      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">ที่อยู่บริษัท</span>
        <textarea
          name="companyAddress"
          rows={2}
          defaultValue={initial.companyAddress}
          className={fieldClass}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">เลขผู้เสียภาษี</span>
          <input
            name="companyTaxId"
            defaultValue={initial.companyTaxId}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">โทรศัพท์บริษัท</span>
          <input
            name="companyPhone"
            defaultValue={initial.companyPhone}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">อีเมลบริษัท</span>
          <input
            name="companyEmail"
            defaultValue={initial.companyEmail}
            className={fieldClass}
          />
        </label>
      </div>

      <section
        id="footer-emails"
        className="space-y-4 rounded-xl border-2 border-[var(--blue)]/40 bg-white p-4 shadow-sm sm:p-5"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--blue)]">
            Footer Contact Emails
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
            อีเมลติดต่อใน Footer
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            ตั้งค่าอีเมล 3 รายการที่จะแสดงในส่วน Footer ของเว็บไซต์ — ลิงก์ mailto: สำหรับส่งอีเมลทันที
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-[var(--foreground)]">
              อีเมลหลัก
            </span>
            <input
              name="mainEmail"
              type="email"
              placeholder="info@jt-absolute.com"
              defaultValue={initial.mainEmail || ""}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-[var(--muted)]">
              อีเมลสำหรับติดต่อทั่วไป
            </span>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-[var(--foreground)]">
              แผนกขาย
            </span>
            <input
              name="salesEmail"
              type="email"
              placeholder="Sales@jt-absolute.com"
              defaultValue={initial.salesEmail || ""}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-[var(--muted)]">
              อีเมลสำหรับติดต่อเรื่องขาย
            </span>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-[var(--foreground)]">
              แผนกสนับสนุน
            </span>
            <input
              name="supportEmail"
              type="email"
              placeholder="Support@jt-absolute.com"
              defaultValue={initial.supportEmail || ""}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-[var(--muted)]">
              อีเมลสำหรับติดต่อเรื่องสนับสนุน
            </span>
          </label>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ธนาคาร</span>
          <input
            name="bankName"
            defaultValue={initial.bankName || ""}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อบัญชี</span>
          <input
            name="bankAccountName"
            defaultValue={initial.bankAccountName || initial.companyName}
            className={fieldClass}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">เลขบัญชี</span>
          <input
            name="bankAccountNumber"
            defaultValue={initial.bankAccountNumber || ""}
            className={fieldClass}
          />
        </label>
      </div>

      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">คำนำหน้าเลขที่ใบเสนอราคา</span>
        <input
          name="quotePrefix"
          defaultValue={initial.quotePrefix}
          className={fieldClass}
        />
      </label>
      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">ข้อความแนะนำหน้าเครื่องคำนวณ</span>
        <textarea
          name="introNote"
          rows={2}
          defaultValue={initial.introNote}
          className={fieldClass}
        />
      </label>
      <label className="text-sm block">
        <span className="mb-1 block text-[var(--muted)]">หมายเหตุท้ายใบเสนอราคา</span>
        <textarea
          name="footerNote"
          rows={3}
          defaultValue={initial.footerNote}
          className={fieldClass}
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {message && <p className="text-sm text-green-700">{message}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-5 py-2.5 font-semibold disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}
      </button>
    </form>
  );
}
