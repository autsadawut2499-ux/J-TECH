import Image from "next/image";
import Link from "next/link";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import { ensurePortfolioProjects } from "@/lib/ensure-portfolio";
import { isUploadedMediaUrl } from "@/lib/media-url";
import { Project } from "@/models/Project";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  // seed เฉพาะโครงการที่ยังไม่มี — ไม่ migrate/loop ทุกครั้งถ้าครบแล้ว
  await ensurePortfolioProjects();
  const projects = await Project.find()
    .select("title slug summary stats coverUrl sortOrder")
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            ผลงานและความสำเร็จ
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            จัดการการ์ดโครงการบนหน้าแรก (ส่วน Portfolio / Achievements)
            การเพิ่ม แก้ไข หรือลบที่นี่จะสะท้อนบนเว็บสาธารณะทันที
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold transition"
        >
          + เพิ่มโครงการ
        </Link>
      </div>

      {projects.length === 0 ? (
        <p className="mt-8 text-[var(--muted)]">ยังไม่มีผลงาน</p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--line)] bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--panel-soft)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">ภาพปก</th>
                <th className="px-4 py-3 font-medium">ชื่อโครงการ</th>
                <th className="px-4 py-3 font-medium">แท็กหมวด</th>
                <th className="px-4 py-3 font-medium">คำอธิบาย</th>
                <th className="px-4 py-3 font-medium">ลิงก์</th>
                <th className="px-4 py-3 font-medium">ลำดับ</th>
                <th className="px-4 py-3 font-medium">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => {
                const cover = project.coverUrl || "";
                return (
                  <tr
                    key={String(project._id)}
                    className="border-b border-[var(--line)] last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="relative h-14 w-24 overflow-hidden rounded-md border border-[var(--line)] bg-[var(--panel-soft)]">
                        {cover ? (
                          <Image
                            src={cover}
                            alt={project.title}
                            fill
                            className="object-cover"
                            unoptimized={isUploadedMediaUrl(cover)}
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-[10px] text-[var(--muted)]">
                            ไม่มีรูป
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--foreground)]">
                      {project.title}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md bg-[var(--orange)]/10 px-2 py-0.5 text-xs font-medium text-[var(--orange)]">
                        {project.stats || "—"}
                      </span>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-[var(--muted)]">
                      <p className="line-clamp-2">{project.summary || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--blue)]">
                      /projects/{project.slug}
                    </td>
                    <td className="px-4 py-3 text-[var(--muted)]">
                      {project.sortOrder ?? 0}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/projects/${project._id}`}
                          className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--blue)]"
                        >
                          แก้ไข
                        </Link>
                        <Link
                          href={`/projects/${project.slug}`}
                          target="_blank"
                          className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--muted)]"
                        >
                          ดูเว็บ
                        </Link>
                        <DeleteProjectButton id={String(project._id)} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
