import { AnyDeskMasterButton } from "@/components/admin/AnyDeskMasterButton";
import { RemoteSupportManager } from "@/components/admin/RemoteSupportManager";
import { ANYDESK_OFFICIAL_URL } from "@/lib/anydesk";
import { connectDB } from "@/lib/mongodb";
import { RemoteClient } from "@/models/RemoteClient";

export const dynamic = "force-dynamic";

export default async function AdminRemoteSupportPage() {
  await connectDB();
  const rows = await RemoteClient.find()
    .select("clientName company anydeskId notes sortOrder")
    .sort({ sortOrder: 1, clientName: 1 })
    .lean();

  const clients = rows.map((row) => ({
    _id: String(row._id),
    clientName: row.clientName,
    company: row.company || "",
    anydeskId: row.anydeskId,
    notes: row.notes || "",
    sortOrder: row.sortOrder ?? 0,
  }));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            Remote Support / AnyDesk
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            กดปุ่มรีโมทเพื่อเปิด{" "}
            <a
              href={ANYDESK_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--orange)] underline"
            >
              {ANYDESK_OFFICIAL_URL}
            </a>{" "}
            ในแท็บใหม่ทันที — ใช้ Copy ID เพื่อคัดลอกรหัสลูกค้าไปวางใน AnyDesk
          </p>
        </div>
      </div>

      <section className="mb-8 rounded-2xl border border-[var(--orange)]/30 bg-orange-50/50 p-5 shadow-sm">
        <p className="text-sm font-semibold text-[var(--foreground)]">
          ปุ่มรีโมทหลัก (Master)
        </p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          เปิดพอร์ทัล AnyDesk ทางการสำหรับดาวน์โหลด / เข้าใช้งานเว็บ
        </p>
        <div className="mt-4">
          <AnyDeskMasterButton />
        </div>
      </section>

      <RemoteSupportManager initialClients={clients} />
    </div>
  );
}
