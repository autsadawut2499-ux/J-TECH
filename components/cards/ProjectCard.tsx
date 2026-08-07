import Image from "next/image";
import Link from "next/link";
import { pickPreferredMediaUrl } from "@/lib/media-url";
import { projectCoverAlt } from "@/lib/seo";

type ProjectCardProps = {
  slug: string;
  title: string;
  summary: string;
  stats: string;
  highlight: string;
  coverUrl: string;
};

export function ProjectCard({
  slug,
  title,
  summary,
  stats,
  highlight,
  coverUrl,
}: ProjectCardProps) {
  const alt = projectCoverAlt({ title, stats, summary });

  return (
    <article className="h-full">
      <Link
        href={`/projects/${slug}`}
        className="project-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blue)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={
              pickPreferredMediaUrl(coverUrl) ||
              "/images/hero-smart-city-hd.webp"
            }
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            quality={75}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute inset-x-3 bottom-3 space-y-2">
            <p className="text-sm font-bold leading-snug text-white drop-shadow sm:text-base">
              {highlight}
            </p>
            <span className="inline-block rounded-md bg-[var(--orange)] px-2.5 py-1 text-xs font-semibold text-white">
              {stats}
            </span>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--blue)]">
            {title}
          </h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">
            {summary}
          </p>
          <span className="mt-4 inline-block text-sm font-medium text-[var(--blue)]">
            ดูรายละเอียดโครงการ →
          </span>
        </div>
      </Link>
    </article>
  );
}
