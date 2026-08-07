import type { Metadata } from "next";

export const SITE_NAME = "เจที แอบโซลูท";
export const SITE_NAME_EN = "JT Absolute";
export const SITE_LEGAL_NAME = "บริษัท เจที แอบโซลูท จำกัด";
export const DEFAULT_OG_IMAGE = "/images/hero-smart-city-hd.webp";

export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;

  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.replace(
    /\/$/,
    "",
  );
  if (productionHost) {
    return productionHost.startsWith("http")
      ? productionHost
      : `https://${productionHost}`;
  }

  const previewHost = process.env.VERCEL_URL?.replace(/\/$/, "");
  if (previewHost) {
    return previewHost.startsWith("http")
      ? previewHost
      : `https://${previewHost}`;
  }

  return "http://localhost:3000";
}

/** ทำให้ path เป็น absolute URL สำหรับ Open Graph / JSON-LD */
export function absoluteUrl(path = "/") {
  if (!path) return getSiteUrl();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = getSiteUrl();
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

type BuildPageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  keywords?: string[];
};

/** Metadata + Open Graph + Twitter ที่ใช้ร่วมกันทุกหน้าสาธารณะ */
export function buildPageMetadata(input: BuildPageMetadataInput): Metadata {
  const canonicalPath = input.path.startsWith("/")
    ? input.path
    : `/${input.path}`;
  const url = absoluteUrl(canonicalPath);
  const image = absoluteUrl(input.image || DEFAULT_OG_IMAGE);
  const imageAlt =
    input.imageAlt || `${input.title} | ${SITE_NAME} — ${SITE_NAME_EN}`;
  const description = input.description.slice(0, 160);

  return {
    title: input.title,
    description,
    keywords: input.keywords,
    alternates: { canonical: canonicalPath },
    robots: input.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "th_TH",
      type: input.type || "website",
      images: [{ url: image, alt: imageAlt, width: 1200, height: 630 }],
      ...(input.type === "article" && input.publishedTime
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime || input.publishedTime,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: [image],
    },
  };
}

/** alt รูปปกผลงาน — รวมชื่อโครงการ + คีย์เวิร์ดบริการ */
export function projectCoverAlt(input: {
  title: string;
  stats?: string;
  summary?: string;
}) {
  const tag = input.stats?.trim();
  const hint = input.summary?.trim().slice(0, 80);
  return [
    `ผลงาน ${input.title}`,
    tag,
    hint,
    "JT Absolute CCTV IT Outsource",
  ]
    .filter(Boolean)
    .join(" — ");
}

/** alt รูปในเนื้อหาบล็อก */
export function contentBlockImageAlt(input: {
  imageAlt?: string;
  heading?: string;
  contextTitle?: string;
}) {
  if (input.imageAlt?.trim()) return input.imageAlt.trim();
  if (input.heading?.trim() && input.contextTitle?.trim()) {
    return `${input.heading.trim()} — ${input.contextTitle.trim()} | ${SITE_NAME_EN}`;
  }
  if (input.heading?.trim()) {
    return `${input.heading.trim()} | ${SITE_NAME_EN}`;
  }
  if (input.contextTitle?.trim()) {
    return `ภาพประกอบ ${input.contextTitle.trim()} | ${SITE_NAME_EN}`;
  }
  return `ภาพประกอบผลงาน ${SITE_NAME_EN}`;
}

/** alt บริการบนหน้าแรก/หน้าบริการ */
export function serviceImageAlt(title: string, extra?: string) {
  return [title, extra, `${SITE_NAME_EN} บริการองค์กร`]
    .filter(Boolean)
    .join(" — ");
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "ProfessionalService"],
    name: SITE_LEGAL_NAME,
    alternateName: [SITE_NAME, SITE_NAME_EN, "J-TECH"],
    url: getSiteUrl(),
    logo: absoluteUrl("/images/logo-jta-transparent.png"),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    telephone: "+66841906030",
    sameAs: ["https://line.me/R/ti/p/@JTABSOLUTE"],
    areaServed: [
      { "@type": "City", name: "Khon Kaen" },
      { "@type": "AdministrativeArea", name: "Isan" },
      { "@type": "Country", name: "TH" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+66841906030",
      contactType: "sales",
      areaServed: "TH",
      availableLanguage: ["Thai", "th"],
    },
    knowsAbout: [
      "IT Outsource",
      "CCTV",
      "Access Control",
      "Gate Barrier",
      "Network",
    ],
    description:
      "IT Outsource, CCTV, Access Control และ Gate Barrier สำหรับองค์กรและโครงการ ขอนแก่นและภาคอีสาน",
    priceRange: "฿฿",
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: SITE_NAME_EN,
    url: getSiteUrl(),
    inLanguage: "th-TH",
    publisher: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
  };
}

export function projectJsonLd(input: {
  title: string;
  summary: string;
  slug: string;
  coverUrl: string;
  stats?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: input.title,
    description: input.summary,
    url: absoluteUrl(`/projects/${input.slug}`),
    image: absoluteUrl(input.coverUrl || DEFAULT_OG_IMAGE),
    about: input.stats || "IT Security Project",
    creator: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
    inLanguage: "th-TH",
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function blogCollectionJsonLd(
  articles: Array<{
    title: string;
    excerpt: string;
    slug: string;
    publishedAt: string;
  }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "บทความความรู้ไอที CCTV และ IT Outsource",
    description: `บทความจาก${SITE_LEGAL_NAME} ด้าน IT Outsource และระบบความปลอดภัย`,
    url: absoluteUrl("/blog"),
    inLanguage: "th-TH",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: getSiteUrl(),
    },
    hasPart: articles.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      description: article.excerpt,
      url: absoluteUrl(`/blog/${article.slug}`),
      datePublished: article.publishedAt,
    })),
  };
}

export function blogPostingJsonLd(input: {
  title: string;
  excerpt: string;
  slug: string;
  coverUrl: string;
  publishedAt: string;
  updatedAt?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.excerpt,
    image: [absoluteUrl(input.coverUrl || DEFAULT_OG_IMAGE)],
    datePublished: input.publishedAt,
    dateModified: input.updatedAt || input.publishedAt,
    author: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/logo-jta-transparent.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blog/${input.slug}`),
    },
    inLanguage: "th-TH",
  };
}

export function servicesCatalogJsonLd(
  services: Array<{ title: string; description: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `บริการของ${SITE_NAME}`,
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.title,
        description: service.description,
        provider: {
          "@type": "Organization",
          name: SITE_LEGAL_NAME,
        },
        areaServed: "TH",
      },
    })),
  };
}
