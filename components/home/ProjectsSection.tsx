import Link from "next/link";
import { ProjectCard } from "@/components/cards/ProjectCard";
import type { CaseStudy } from "@/lib/projects";

export function ProjectsSection({ projects }: { projects: CaseStudy[] }) {
  return (
    <section id="projects" className="section-light px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[var(--orange)]">
              Case Studies / ผลงานโครงการ
            </p>
            <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            ผลงานและความสำเร็จ
          </h2>
          <p className="mt-3 text-[var(--muted)]">
              ชมตัวอย่างโครงการจริงที่เราได้รับความไว้วางใจจากองค์กรชั้นนำ
          </p>
          </div>
          <Link
            href="/gallery"
            className="rounded-lg border border-[var(--line)] bg-[var(--panel)] px-4 py-2 text-sm font-medium text-[var(--blue)]"
          >
            แกลเลอรี่ผลงาน
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard
              key={project.slug}
              slug={project.slug}
              title={project.title}
              summary={project.summary}
              stats={project.stats}
              highlight={project.highlight}
              coverUrl={project.coverUrl}
            />
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">
            ต้องการผลงานลักษณะเดียวกันสำหรับองค์กรของคุณ?
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            ทีมงานพร้อมสำรวจหน้างาน ประเมินจำนวนจุด CCTV / ไม้กั้น
            และเสนอแพ็กเกจที่คุมงบได้
          </p>
          <Link
            href="/quote"
            className="btn-primary mt-5 inline-flex rounded-lg px-5 py-2.5 text-sm font-semibold"
          >
            ขอใบเสนอราคาด่วน
          </Link>
        </div>
      </div>
    </section>
  );
}
