import Image from "next/image";
import { getSiteAssetUrl } from "@/lib/site-assets";

type PageBannerProps = {
  eyebrow: string;
  title: string;
  description?: string;
  imageSrc?: string;
};

export async function PageBanner({
  eyebrow,
  title,
  description,
  imageSrc,
}: PageBannerProps) {
  const bannerSrc =
    imageSrc || (await getSiteAssetUrl("page-banner", ""));

  return (
    <section className="site-top-dark relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 sm:pb-24">
      {bannerSrc ? (
        <>
          <Image
            src={bannerSrc}
            alt={`${title} — ${eyebrow} | JT Absolute`}
            fill
            priority
            quality={80}
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />
          <div
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,15,0.72)_0%,rgba(7,24,51,0.78)_55%,rgba(11,42,85,0.88)_100%)]"
            aria-hidden
          />
        </>
      ) : null}

      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-[var(--orange-bright)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--orange-bright)]" />
          {eyebrow}
        </p>
        <h1 className="hero-copy mt-3 max-w-3xl text-4xl font-bold text-white md:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base text-white/85">{description}</p>
        ) : null}
      </div>
    </section>
  );
}
