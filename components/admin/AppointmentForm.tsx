"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  APPOINTMENT_CUSTOMER_CATEGORY_LABELS,
  APPOINTMENT_STATUS_LABELS,
  APPOINTMENT_TYPE_LABELS,
  CUSTOMER_STATUS_LABELS,
} from "@/lib/admin-docs";

type CustomerOption = {
  _id: string;
  name: string;
  phone: string;
  company?: string;
  status?: string;
};

type CustomerCategory = "new" | "existing" | "support" | "partner";

const CATEGORY_OPTIONS: Array<{
  value: CustomerCategory;
  label: string;
  hint: string;
}> = [
  {
    value: "new",
    label: APPOINTMENT_CUSTOMER_CATEGORY_LABELS.new,
    hint: "กรอกชื่อและเบอร์ด้วยตนเอง",
  },
  {
    value: "existing",
    label: APPOINTMENT_CUSTOMER_CATEGORY_LABELS.existing,
    hint: "เลือกลูกค้าเก่าจากฐานข้อมูล หรือระบุชื่อเอง",
  },
  {
    value: "support",
    label: APPOINTMENT_CUSTOMER_CATEGORY_LABELS.support,
    hint: "นัดซัพพอร์ต / บริการหลังการขาย — เลือกจากฐานข้อมูลได้",
  },
  {
    value: "partner",
    label: APPOINTMENT_CUSTOMER_CATEGORY_LABELS.partner,
    hint: "พาร์ทเนอร์หรือผู้รับเหมา — เลือกจากฐานข้อมูลหรือระบุเอง",
  },
];

function matchesCategory(customer: CustomerOption, category: CustomerCategory) {
  const status = customer.status || "";
  if (category === "new") return status === "new";
  if (category === "existing") {
    return ["contacted", "in_progress", "won"].includes(status) || !status;
  }
  if (category === "support") {
    return status === "won" || status === "in_progress" || status === "contacted";
  }
  // partner: show all saved contacts as candidates
  return true;
}

export function AppointmentForm({
  customers = [],
}: {
  customers?: CustomerOption[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [category, setCategory] = useState<CustomerCategory>("existing");
  const [pickMode, setPickMode] = useState<"custom" | "saved">("saved");
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [search, setSearch] = useState("");

  const field =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 outline-none focus:border-[var(--blue)]";

  const showSavedPicker = category !== "new";

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers
      .filter((c) => matchesCategory(c, category))
      .filter((c) => {
        if (!q) return true;
        const hay = `${c.name} ${c.phone} ${c.company || ""}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 80);
  }, [customers, category, search]);

  // When category is "new", also offer other new-status customers as optional picks
  const newCategoryCustomers = useMemo(() => {
    if (category !== "new") return [];
    const q = search.trim().toLowerCase();
    return customers
      .filter((c) => c.status === "new")
      .filter((c) => {
        if (!q) return true;
        return `${c.name} ${c.phone}`.toLowerCase().includes(q);
      })
      .slice(0, 40);
  }, [customers, category, search]);

  function applyCustomer(id: string) {
    setCustomerId(id);
    if (!id) {
      setPickMode("custom");
      return;
    }
    const selected = customers.find((c) => c._id === id);
    if (selected) {
      setPickMode("saved");
      setCustomerName(selected.name);
      setPhone(selected.phone || "");
    }
  }

  function onCategoryChange(next: CustomerCategory) {
    setCategory(next);
    setCustomerId("");
    setSearch("");
    if (next === "new") {
      setPickMode("custom");
      setCustomerName("");
      setPhone("");
    } else {
      setPickMode(customers.length > 0 ? "saved" : "custom");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const selected = customers.find((c) => c._id === customerId);

    const payload = {
      title: form.get("title"),
      customerId: pickMode === "saved" ? customerId : "",
      customerName:
        customerName.trim() || selected?.name || "",
      phone: phone.trim() || selected?.phone || "",
      customerCategory: category,
      type: form.get("type"),
      status: form.get("status"),
      startAt: form.get("startAt"),
      endAt: form.get("endAt") || undefined,
      location: form.get("location"),
      notes: form.get("notes"),
    };

    if (!payload.customerName) {
      setError("กรุณาระบุชื่อลูกค้า หรือเลือกลูกค้าจากรายการ");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      router.refresh();
      e.currentTarget.reset();
      setCategory("existing");
      setPickMode(customers.length > 0 ? "saved" : "custom");
      setCustomerId("");
      setCustomerName("");
      setPhone("");
      setSearch("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  const listForPicker =
    category === "new" ? newCategoryCustomers : filteredCustomers;

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm"
    >
      <h2 className="text-lg font-semibold">เพิ่มนัดหมาย</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">หัวข้อ *</span>
          <input
            name="title"
            required
            className={field}
            placeholder="สำรวจหน้างาน / ติดตั้ง"
          />
        </label>

        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">
            หมวดลูกค้า / ประเภท *
          </span>
          <select
            className={field}
            value={category}
            onChange={(e) =>
              onCategoryChange(e.target.value as CustomerCategory)
            }
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-[var(--muted)]">
            {CATEGORY_OPTIONS.find((o) => o.value === category)?.hint}
          </span>
        </label>

        {showSavedPicker ? (
          <div className="space-y-2 sm:col-span-2">
            <span className="block text-sm text-[var(--muted)]">เลือกลูกค้า</span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPickMode("custom");
                  setCustomerId("");
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  pickMode === "custom"
                    ? "border-[var(--orange)] bg-orange-50 text-[var(--orange)]"
                    : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                — ระบุชื่อเอง —
              </button>
              <button
                type="button"
                onClick={() => setPickMode("saved")}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  pickMode === "saved"
                    ? "border-[var(--blue)] bg-[var(--light-blue)] text-[var(--blue)]"
                    : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                เลือกจากฐานข้อมูล
              </button>
            </div>

            {pickMode === "saved" ? (
              <div className="space-y-2 rounded-xl border border-[var(--line)] bg-[var(--panel-soft)] p-3">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาชื่อ / เบอร์ / บริษัท..."
                  className={field}
                />
                <select
                  className={field}
                  value={customerId}
                  onChange={(e) => applyCustomer(e.target.value)}
                >
                  <option value="">— เลือกลูกค้าจากรายการ —</option>
                  {listForPicker.length === 0 ? (
                    <option value="" disabled>
                      {customers.length === 0
                        ? "ยังไม่มีลูกค้าในระบบ — ใช้ระบุชื่อเอง"
                        : "ไม่พบลูกค้าที่ตรงเงื่อนไข"}
                    </option>
                  ) : (
                    listForPicker.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                        {c.company ? ` · ${c.company}` : ""}
                        {c.phone ? ` · ${c.phone}` : ""}
                        {c.status
                          ? ` (${CUSTOMER_STATUS_LABELS[c.status] || c.status})`
                          : ""}
                      </option>
                    ))
                  )}
                </select>
                <p className="text-xs text-[var(--muted)]">
                  แสดง {listForPicker.length} รายการ
                  {search ? " ตามคำค้นหา" : ""} · หมวด:{" "}
                  {APPOINTMENT_CUSTOMER_CATEGORY_LABELS[category]}
                </p>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="sm:col-span-2 rounded-xl border border-dashed border-[var(--orange)]/40 bg-orange-50/40 px-3 py-2 text-xs text-[var(--muted)]">
            หมวดลูกค้าใหม่ — กรอกชื่อและเบอร์ด้านล่างได้เลย
            {newCategoryCustomers.length > 0 ? (
              <div className="mt-2 space-y-2">
                <p>หรือเลือกจากลูกค้าสถานะ “ใหม่” ที่มีในระบบ:</p>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาลูกค้าใหม่..."
                  className={field}
                />
                <select
                  className={field}
                  value={customerId}
                  onChange={(e) => {
                    const id = e.target.value;
                    if (!id) {
                      setCustomerId("");
                      return;
                    }
                    applyCustomer(id);
                    setPickMode("saved");
                  }}
                >
                  <option value="">— ระบุชื่อเอง (ค่าเริ่มต้น) —</option>
                  {newCategoryCustomers.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                      {c.phone ? ` · ${c.phone}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        )}

        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ชื่อลูกค้า *</span>
          <input
            name="customerName"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              if (pickMode === "saved" && customerId) {
                // editing name after pick → still ok
              }
            }}
            className={field}
            placeholder="ชื่อผู้ติดต่อ / บริษัท"
            required
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">เบอร์โทร</span>
          <input
            name="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={field}
            placeholder="08x-xxx-xxxx"
          />
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">ประเภทงาน</span>
          <select
            name="type"
            defaultValue={category === "support" ? "service" : "meeting"}
            className={field}
            key={`type-${category}`}
          >
            {Object.entries(APPOINTMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">สถานะ</span>
          <select name="status" defaultValue="scheduled" className={field}>
            {Object.entries(APPOINTMENT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">วัน-เวลาเริ่ม *</span>
          <input
            name="startAt"
            type="datetime-local"
            required
            className={field}
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-[var(--muted)]">วัน-เวลาสิ้นสุด</span>
          <input name="endAt" type="datetime-local" className={field} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">สถานที่</span>
          <input name="location" className={field} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-[var(--muted)]">หมายเหตุ</span>
          <textarea name="notes" rows={2} className={field} />
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
      >
        {loading ? "กำลังบันทึก..." : "บันทึกนัดหมาย"}
      </button>
    </form>
  );
}
