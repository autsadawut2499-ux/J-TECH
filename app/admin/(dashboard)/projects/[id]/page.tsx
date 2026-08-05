import { notFound } from "next/navigation";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import type { ContentBlock } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { Project } from "@/models/Project";

type Props = { params: Promise<{ id: string }> };

export default async function EditProjectPage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const project = await Project.findById(id).lean();
  if (!project) notFound();

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">แก้ไขโครงการ</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        แก้ไขการ์ดผลงานบนหน้าแรกและหน้ารายละเอียดโครงการ
      </p>
      <ProjectEditor
        id={String(project._id)}
        initial={{
          title: project.title,
          slug: project.slug,
          summary: project.summary,
          body: project.body,
          coverUrl: project.coverUrl,
          stats: project.stats,
          highlight: project.highlight || project.stats,
          sortOrder: project.sortOrder,
          blocks: ((project.blocks || []) as ContentBlock[]).map((block) => ({
            id: block.id,
            sortOrder: block.sortOrder ?? 0,
            heading: block.heading || "",
            text: block.text || "",
            imageUrl: block.imageUrl || "",
            imageAlt: block.imageAlt || "",
          })),
        }}
      />
    </div>
  );
}
