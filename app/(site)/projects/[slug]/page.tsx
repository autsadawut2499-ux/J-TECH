import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ContentBlocks } from "@/components/content/ContentBlocks";
import { PageBanner } from "@/components/layout/PageBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { caseStudies } from "@/lib/projects";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  projectCoverAlt,
  projectJsonLd,
} from "@/lib/seo";
import { getResolvedCaseStudy } from "@/lib/site-assets";
import { PROJECT_SLUG_ALIASES, resolveProjectSlug } from "@/lib/slug";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const { connectDB } = await import("@/lib/mongodb");
    const { Project } = await import("@/models/Project");
    await connectDB();
    const rows = await Project.find().select("slug").lean();
    const fromDb = rows
      .map((row) => row.slug)
      .filter(Boolean)
      .map((slug) => ({ slug }));
    if (fromDb.length) return fromDb;
  } catch {
    // use seed slugs
  }
  return caseStudies.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: raw } = await params;
  const slug = resolveProjectSlug(raw);
  const project = await getResolvedCaseStudy(slug);
  if (!project) {
    return buildPageMetadata({
      title: "ไม่พบผลงาน",
      description: "ไม่พบหน้าผลงานที่ต้องการ",
      path: `/projects/${raw}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${project.title} — ผลงานและความสำเร็จ`,
    description: project.summary || project.highlight || project.title,
    path: `/projects/${project.slug}`,
    image: project.coverUrl,
    imageAlt: projectCoverAlt(project),
    type: "article",
    keywords: [
      project.title,
      project.stats,
      "ผลงาน JT Absolute",
      "CCTV",
      "IT Outsource",
    ].filter(Boolean) as string[],
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug: raw } = await params;

  if (PROJECT_SLUG_ALIASES[raw]) {
    permanentRedirect(`/projects/${PROJECT_SLUG_ALIASES[raw]}`);
  }

  const project = await getResolvedCaseStudy(raw);
  if (!project) notFound();

  return (
    <article className="min-h-screen">
      <JsonLd
        data={[
          projectJsonLd({
            title: project.title,
            summary: project.summary,
            slug: project.slug,
            coverUrl: project.coverUrl,
            stats: project.stats,
          }),
          breadcrumbJsonLd([
            { name: "หน้าหลัก", path: "/" },
            { name: "ผลงาน", path: "/#projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
        ]}
      />

      <PageBanner
        eyebrow="ผลงานและความสำเร็จ"
        title={project.title}
        description={project.summary}
      />

      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <nav aria-label="breadcrumb" className="text-sm text-[var(--muted)]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[var(--blue)]">
                หน้าหลัก
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/#projects" className="hover:text-[var(--blue)]">
                ผลงานและความสำเร็จ
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-[var(--foreground)]">{project.title}</li>
          </ol>
        </nav>

        <header className="mt-6">
          <div className="flex flex-wrap gap-3">
            <span className="inline-flex rounded-md bg-[var(--orange)] px-3 py-1 text-sm font-semibold text-white">
              {project.stats}
            </span>
            <span className="inline-flex rounded-md bg-[var(--light-blue)] px-3 py-1 text-sm font-medium text-[var(--blue)]">
              บริษัท เจที แอบโซลูท จำกัด
            </span>
          </div>

          {project.highlight ? (
            <p className="mt-4 text-lg font-semibold text-[var(--foreground)]">
              {project.highlight}
            </p>
          ) : null}
        </header>

        <section className="mt-8" aria-label="รายละเอียดโครงการ">
          <ContentBlocks
            blocks={project.blocks}
            fallbackText={project.body}
            contextTitle={project.title}
          />
        </section>

        <footer className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#contact"
            className="btn-primary inline-flex items-center justify-center rounded-lg px-6 py-3 font-semibold transition"
          >
            ขอใบเสนอราคาสำหรับงานลักษณะนี้
          </Link>
          <a
            href="https://line.me/R/ti/p/@JTABSOLUTE"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center justify-center rounded-lg px-6 py-3 font-semibold transition"
          >
            ทัก LINE สอบถามโครงการ
          </a>
        </footer>
      </div>
    </article>
  );
}
