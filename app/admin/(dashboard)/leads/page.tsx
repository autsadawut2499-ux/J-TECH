import Link from "next/link";
import { ConvertLeadButton } from "@/components/admin/ConvertLeadButton";
import { DeleteLeadButton } from "@/components/admin/DeleteLeadButton";
import { LeadNotesForm } from "@/components/admin/LeadNotesForm";
import { LeadStatusSelect } from "@/components/admin/LeadStatusSelect";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
} from "@/lib/admin-docs";
import { connectDB } from "@/lib/mongodb";
import { Lead, LEAD_STATUSES } from "@/models/Lead";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ status?: string; source?: string }>;
};

export default async function AdminLeadsPage({ searchParams }: Props) {
  const params = await searchParams;
  const statusFilter =
    params.status &&
    LEAD_STATUSES.includes(params.status as (typeof LEAD_STATUSES)[number])
      ? params.status
      : "";
  const sourceFilter = params.source?.trim() || "";

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (statusFilter) filter.status = statusFilter;
  if (sourceFilter) filter.source = sourceFilter;

  const [leads, pendingCount] = await Promise.all([
    Lead.find(filter)
      .select(
        "name phone email address message source status notes convertedCustomerId createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(300)
      .lean(),
    // รวมเอกสารเก่าที่ยังไม่มีฟิลด์ status
    Lead.countDocuments({
      $or: [
        { status: "new" },
        { status: { $exists: false } },
        { status: null },
      ],
    }),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            ลูกค้าสนใจจากเว็บ
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            ข้อมูลจากฟอร์มติดต่อหน้าแรก / หน้าติดต่อเรา และจากเครื่องคำนวณใบเสนอราคา
            — เก็บในฐานข้อมูล MongoDB คอลเลกชัน{" "}
            <code className="rounded bg-[var(--panel-soft)] px-1.5 py-0.5 text-xs">
              leads
            </code>
          </p>
          <p className="mt-2 text-sm text-[var(--orange)]">
            รอดำเนินการ (ใหม่): {pendingCount} รายการ
          </p>
        </div>
        <Link
          href="/contact"
          target="_blank"
          className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          เปิดหน้าฟอร์มเว็บ
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <FilterChip href="/admin/leads" active={!statusFilter && !sourceFilter}>
          ทั้งหมด
        </FilterChip>
        {Object.entries(LEAD_STATUS_LABELS).map(([value, label]) => (
          <FilterChip
            key={value}
            href={`/admin/leads?status=${value}`}
            active={statusFilter === value}
          >
            {label}
          </FilterChip>
        ))}
        <FilterChip
          href="/admin/leads?source=landing"
          active={sourceFilter === "landing"}
        >
          จากหน้าแรก
        </FilterChip>
        <FilterChip
          href="/admin/leads?source=contact"
          active={sourceFilter === "contact"}
        >
          จากหน้าติดต่อ
        </FilterChip>
        <FilterChip
          href="/admin/leads?source=quote-generator"
          active={sourceFilter === "quote-generator"}
        >
          จากใบเสนอราคา
        </FilterChip>
      </div>

      <div className="mt-8 space-y-4">
        {leads.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">
            ยังไม่มีข้อมูลตามตัวกรองนี้ — เมื่อมีคนกรอกฟอร์มบนเว็บจะปรากฏที่นี่
          </p>
        ) : (
          leads.map((lead) => {
            const status = lead.status || "new";
            return (
              <article
                key={String(lead._id)}
                className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-[var(--foreground)]">
                        {lead.name}
                      </h2>
                      <span className="rounded-md bg-[var(--light-blue)] px-2 py-0.5 text-xs font-semibold text-[var(--blue)]">
                        {LEAD_STATUS_LABELS[status] || status}
                      </span>
                      <span className="rounded-md bg-[var(--panel-soft)] px-2 py-0.5 text-xs text-[var(--muted)]">
                        {LEAD_SOURCE_LABELS[lead.source] || lead.source || "เว็บไซต์"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      โทร:{" "}
                      {lead.phone ? (
                        <a
                          href={`tel:${lead.phone}`}
                          className="font-medium text-[var(--blue)]"
                        >
                          {lead.phone}
                        </a>
                      ) : (
                        "-"
                      )}
                      {lead.email ? ` · ${lead.email}` : ""}
                    </p>
                    {lead.address ? (
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        ที่อยู่ / หน้างาน: {lead.address}
                      </p>
                    ) : null}
                    {lead.message ? (
                      <p className="mt-3 whitespace-pre-wrap rounded-lg bg-[var(--panel-soft)] px-3 py-2 text-sm text-[var(--foreground)]">
                        {lead.message}
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      ส่งเมื่อ{" "}
                      {new Date(lead.createdAt).toLocaleString("th-TH", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                    <LeadNotesForm
                      id={String(lead._id)}
                      notes={lead.notes || ""}
                    />
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <LeadStatusSelect id={String(lead._id)} status={status} />
                    <ConvertLeadButton
                      id={String(lead._id)}
                      customerId={lead.convertedCustomerId || undefined}
                    />
                    <DeleteLeadButton id={String(lead._id)} />
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "bg-[var(--blue)] text-white"
          : "border border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--blue)] hover:text-[var(--blue)]"
      }`}
    >
      {children}
    </Link>
  );
}
