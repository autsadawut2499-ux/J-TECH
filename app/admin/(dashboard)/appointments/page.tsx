import { AppointmentForm } from "@/components/admin/AppointmentForm";
import { AppointmentStatusSelect } from "@/components/admin/AppointmentStatusSelect";
import { DeleteAppointmentButton } from "@/components/admin/DeleteAppointmentButton";
import {
  APPOINTMENT_CUSTOMER_CATEGORY_LABELS,
  APPOINTMENT_TYPE_LABELS,
} from "@/lib/admin-docs";
import { connectDB } from "@/lib/mongodb";
import { Appointment } from "@/models/Appointment";
import { Customer } from "@/models/Customer";

export const dynamic = "force-dynamic";

export default async function AdminAppointmentsPage() {
  await connectDB();
  const [appointments, customers] = await Promise.all([
    Appointment.find()
      .select(
        "title type status startAt endAt customerName phone customerCategory location notes",
      )
      .sort({ startAt: 1 })
      .limit(200)
      .lean(),
    Customer.find()
      .sort({ name: 1 })
      .select("name phone company status")
      .limit(500)
      .lean(),
  ]);

  const upcoming = appointments.filter(
    (a) => a.status !== "cancelled" && a.status !== "done",
  );
  const past = appointments.filter(
    (a) => a.status === "cancelled" || a.status === "done",
  );

  return (
    <div>
      <h1 className="text-3xl font-bold">ตารางนัดหมาย</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        บันทึกคิวสำรวจ ติดตั้ง หรือเข้าพบลูกค้า
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <AppointmentForm
          customers={customers.map((c) => ({
            _id: String(c._id),
            name: c.name,
            phone: c.phone || "",
            company: c.company || "",
            status: c.status || "",
          }))}
        />

        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-semibold">นัดหมายที่จะถึง</h2>
            <div className="space-y-3">
              {upcoming.length === 0 && (
                <p className="text-sm text-[var(--muted)]">ยังไม่มีนัดหมาย</p>
              )}
              {upcoming.map((item) => (
                <article
                  key={String(item._id)}
                  className="rounded-xl border border-[var(--line)] bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {item.customerName || "-"}
                        {item.phone ? ` · ${item.phone}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[var(--blue)]">
                        {APPOINTMENT_TYPE_LABELS[item.type] || item.type}
                        {item.customerCategory
                          ? ` · ${APPOINTMENT_CUSTOMER_CATEGORY_LABELS[item.customerCategory] || item.customerCategory}`
                          : ""}{" "}
                        · {new Date(item.startAt).toLocaleString("th-TH")}
                      </p>
                      {item.location ? (
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          สถานที่: {item.location}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <AppointmentStatusSelect
                        id={String(item._id)}
                        status={item.status}
                      />
                      <DeleteAppointmentButton id={String(item._id)} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold text-[var(--muted)]">
                เสร็จสิ้น / ยกเลิก
              </h2>
              <div className="space-y-2">
                {past.map((item) => (
                  <div
                    key={String(item._id)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm"
                  >
                    <span>
                      {item.title} · {item.customerName} ·{" "}
                      {new Date(item.startAt).toLocaleDateString("th-TH")}
                    </span>
                    <DeleteAppointmentButton id={String(item._id)} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
