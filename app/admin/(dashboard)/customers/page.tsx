import Link from "next/link";
import { CUSTOMER_STATUS_LABELS } from "@/lib/admin-docs";
import { connectDB } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";
import { DeleteCustomerButton } from "@/components/admin/DeleteCustomerButton";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await connectDB();
  const customers = await Customer.find()
    .select("name company phone email status jobDetails updatedAt")
    .sort({ updatedAt: -1 })
    .limit(300)
    .lean();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">รายชื่อลูกค้า</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            ข้อมูลลูกค้า สถานะการติดต่อ และรายละเอียดงาน
          </p>
        </div>
        <Link
          href="/admin/customers/new"
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
        >
          + เพิ่มลูกค้า
        </Link>
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--line)] bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[var(--panel-soft)] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3 font-semibold">ลูกค้า</th>
              <th className="px-4 py-3 font-semibold">ติดต่อ</th>
              <th className="px-4 py-3 font-semibold">สถานะ</th>
              <th className="px-4 py-3 font-semibold">รายละเอียดงาน</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--muted)]">
                  ยังไม่มีลูกค้า — เพิ่มรายชื่อได้เลย
                </td>
              </tr>
            )}
            {customers.map((c) => (
              <tr key={String(c._id)} className="border-t border-[var(--line)]">
                <td className="px-4 py-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-[var(--muted)]">{c.company || "-"}</p>
                </td>
                <td className="px-4 py-3 text-[var(--muted)]">
                  <p>{c.phone || "-"}</p>
                  <p className="text-xs">{c.email || "-"}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-md bg-[var(--light-blue)] px-2 py-1 text-xs font-semibold text-[var(--blue)]">
                    {CUSTOMER_STATUS_LABELS[c.status] || c.status}
                  </span>
                </td>
                <td className="max-w-xs px-4 py-3 text-[var(--muted)]">
                  <p className="line-clamp-2">{c.jobDetails || "-"}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link
                      href={`/admin/customers/${c._id}`}
                      className="rounded-md border border-[var(--line)] px-2 py-1 text-xs text-[var(--blue)]"
                    >
                      แก้ไข
                    </Link>
                    <DeleteCustomerButton id={String(c._id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
