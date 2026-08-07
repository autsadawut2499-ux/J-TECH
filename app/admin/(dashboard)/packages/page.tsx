import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { CctvPackage } from "@/models/CctvPackage";
import { DeletePackageButton } from "@/components/admin/DeletePackageButton";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  await connectDB();
  const packages = await CctvPackage.find()
    .select("name packageKey price unit featured active sortOrder")
    .sort({ sortOrder: 1 })
    .lean();

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            แพ็กเกจ CCTV
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            แก้ไขราคา สเปก และคุณสมบัติได้ทันที — แสดงบนหน้าแรกอัตโนมัติ
          </p>
        </div>
        <Link
          href="/admin/packages/new"
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold transition"
        >
          + เพิ่มแพ็กเกจ
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {packages.length === 0 && (
          <p className="text-[var(--muted)]">
            ยังไม่มีแพ็กเกจในฐานข้อมูล — รัน{" "}
            <code className="rounded bg-[var(--panel-soft)] px-1.5 py-0.5 text-xs">
              npm run seed
            </code>{" "}
            หรือเพิ่มใหม่
          </p>
        )}
        {packages.map((pkg) => (
          <div
            key={String(pkg._id)}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 py-3 shadow-sm"
          >
            <div>
              <p className="font-medium text-[var(--foreground)]">
                {pkg.name}
                {pkg.featured ? (
                  <span className="ml-2 text-xs font-semibold text-[var(--orange)]">
                    แนะนำ
                  </span>
                ) : null}
                {!pkg.active ? (
                  <span className="ml-2 text-xs text-[var(--muted)]">
                    (ซ่อน)
                  </span>
                ) : null}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {pkg.price} {pkg.unit} · รหัส: {pkg.packageKey} · ลำดับ{" "}
                {pkg.sortOrder}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/admin/packages/${pkg._id}`}
                className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--blue)]"
              >
                แก้ไข
              </Link>
              <DeletePackageButton id={String(pkg._id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
