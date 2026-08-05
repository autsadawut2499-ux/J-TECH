"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RemoteConnectActions } from "@/components/admin/RemoteConnectActions";
import { normalizeAnydeskId } from "@/lib/anydesk";

export type RemoteClientRow = {
  _id: string;
  clientName: string;
  company: string;
  anydeskId: string;
  notes: string;
  sortOrder?: number;
};

type Props = {
  initialClients: RemoteClientRow[];
};

const emptyForm = {
  clientName: "",
  company: "",
  anydeskId: "",
  notes: "",
};

export function RemoteSupportManager({ initialClients }: Props) {
  const router = useRouter();
  const [clients, setClients] = useState(initialClients);
  const [prevInitialClients, setPrevInitialClients] = useState(initialClients);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (initialClients !== prevInitialClients) {
    setPrevInitialClients(initialClients);
    setClients(initialClients);
  }

  const fieldClass =
    "w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--blue)]";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((client) => {
      const haystack = [
        client.clientName,
        client.company,
        client.anydeskId,
        client.notes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [clients, query]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  }

  function startEdit(client: RemoteClientRow) {
    setEditingId(client._id);
    setForm({
      clientName: client.clientName,
      company: client.company || "",
      anydeskId: client.anydeskId,
      notes: client.notes || "",
    });
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      clientName: form.clientName.trim(),
      company: form.company.trim(),
      anydeskId: form.anydeskId.trim(),
      notes: form.notes.trim(),
    };

    if (!normalizeAnydeskId(payload.anydeskId)) {
      setError("กรุณากรอก AnyDesk ID ให้ถูกต้อง");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        editingId ? `/api/remote-clients/${editingId}` : "/api/remote-clients",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");

      const row: RemoteClientRow = {
        _id: String(data._id),
        clientName: data.clientName,
        company: data.company || "",
        anydeskId: data.anydeskId,
        notes: data.notes || "",
        sortOrder: data.sortOrder ?? 0,
      };

      setClients((prev) => {
        if (editingId) {
          return prev.map((item) => (item._id === editingId ? row : item));
        }
        return [row, ...prev];
      });
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string, label: string) {
    if (!confirm(`ลบรีโมทของ “${label}”?`)) return;
    setError("");
    try {
      const res = await fetch(`/api/remote-clients/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "ลบไม่สำเร็จ");
      setClients((prev) => prev.filter((item) => item._id !== id));
      if (editingId === id) resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "ลบไม่สำเร็จ");
    }
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              {editingId ? "แก้ไขรายการรีโมท" : "เพิ่มลูกค้ารีโมทใหม่"}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              กรอกชื่อลูกค้าและ AnyDesk ID — ปุ่มเชื่อมต่อจะเปิด https://anydesk.com ในแท็บใหม่
            </p>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--muted)]"
            >
              ยกเลิกการแก้ไข
            </button>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--muted)]">ชื่อลูกค้า *</span>
            <input
              required
              value={form.clientName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, clientName: e.target.value }))
              }
              placeholder="เช่น คุณสมชาย"
              className={fieldClass}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-[var(--muted)]">ชื่อบริษัท</span>
            <input
              value={form.company}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, company: e.target.value }))
              }
              placeholder="เช่น บริษัท ABC จำกัด"
              className={fieldClass}
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-[var(--muted)]">AnyDesk ID *</span>
            <input
              required
              value={form.anydeskId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, anydeskId: e.target.value }))
              }
              placeholder="เช่น 123 456 789"
              className={fieldClass}
              inputMode="numeric"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-[var(--muted)]">หมายเหตุ</span>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="เช่น เครื่องบัญชี / รหัสผ่านชั่วคราว / เวลาที่สะดวก"
              className={fieldClass}
            />
          </label>

          {error ? (
            <p className="sm:col-span-2 text-sm text-red-600">{error}</p>
          ) : null}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {loading
                ? "กำลังบันทึก..."
                : editingId
                  ? "บันทึกการแก้ไข"
                  : "+ เพิ่มลูกค้ารีโมท"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-[var(--line)] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              รายการรีโมทลูกค้า
            </h2>
            <p className="text-sm text-[var(--muted)]">
              {filtered.length} รายการ — กด{" "}
              <span className="font-semibold text-[var(--orange)]">
                เชื่อมต่อ AnyDesk
              </span>{" "}
              เพื่อเปิด https://anydesk.com ในแท็บใหม่ หรือ{" "}
              <span className="font-semibold text-[var(--blue)]">Copy ID</span>
            </p>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อ / บริษัท / AnyDesk ID"
            className="w-full max-w-xs rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm outline-none focus:border-[var(--blue)]"
          />
        </div>

        {/* Card layout — เน้นปุ่มเชื่อมต่อ */}
        <div className="grid gap-4 p-4 md:hidden">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">
              {clients.length === 0
                ? "ยังไม่มีรายการรีโมท — เพิ่มลูกค้าด้านบนได้เลย"
                : "ไม่พบรายการที่ตรงกับคำค้นหา"}
            </p>
          ) : (
            filtered.map((client) => (
              <article
                key={client._id}
                className="rounded-xl border border-[var(--line)] bg-[var(--panel-soft)] p-4"
              >
                <div className="mb-3">
                  <p className="font-semibold text-[var(--foreground)]">
                    {client.clientName}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {client.company || "—"}
                  </p>
                  {client.notes ? (
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {client.notes}
                    </p>
                  ) : null}
                </div>
                <RemoteConnectActions
                  anydeskId={client.anydeskId}
                  prominent
                />
                <div className="mt-3 flex gap-2 border-t border-[var(--line)] pt-3">
                  <button
                    type="button"
                    onClick={() => startEdit(client)}
                    className="rounded-md border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--blue)]"
                  >
                    แก้ไข
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(client._id, client.clientName)}
                    className="rounded-md border border-red-300 px-3 py-1.5 text-xs text-red-600"
                  >
                    ลบ
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Table layout — desktop */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[var(--panel-soft)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-semibold">ลูกค้า / บริษัท</th>
                <th className="px-4 py-3 font-semibold">
                  เชื่อมต่อรีโมท (AnyDesk)
                </th>
                <th className="px-4 py-3 font-semibold">หมายเหตุ</th>
                <th className="px-4 py-3 font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-[var(--muted)]"
                  >
                    {clients.length === 0
                      ? "ยังไม่มีรายการรีโมท — เพิ่มลูกค้าด้านบนได้เลย"
                      : "ไม่พบรายการที่ตรงกับคำค้นหา"}
                  </td>
                </tr>
              ) : (
                filtered.map((client) => (
                  <tr
                    key={client._id}
                    className="border-t border-[var(--line)] align-top"
                  >
                    <td className="px-4 py-4">
                      <p className="font-medium text-[var(--foreground)]">
                        {client.clientName}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {client.company || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <RemoteConnectActions
                        anydeskId={client.anydeskId}
                        prominent
                      />
                    </td>
                    <td className="max-w-xs px-4 py-4 text-[var(--muted)]">
                      <p className="whitespace-pre-wrap">
                        {client.notes || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(client)}
                          className="rounded-md border border-[var(--line)] px-2.5 py-1 text-xs text-[var(--blue)]"
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onDelete(client._id, client.clientName)
                          }
                          className="rounded-md border border-red-300 px-2.5 py-1 text-xs text-red-600"
                        >
                          ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
