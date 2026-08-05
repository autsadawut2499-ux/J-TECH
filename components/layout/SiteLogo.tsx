import Image from "next/image";
import Link from "next/link";

type SiteLogoProps = {
  variant?: "header" | "footer";
  src?: string;
};

export function SiteLogo({
  variant = "header",
  src = "/images/logo-jta-transparent.png",
}: SiteLogoProps) {
  const isHeader = variant === "header";
  const logoSrc =
    !src || src === "/images/logo-jta.png"
      ? "/images/logo-jta-transparent.png"
      : src;

  return (
    <Link
      href="/"
      className={`flex min-w-0 shrink-0 items-center gap-2.5 ${
        isHeader ? "" : "gap-3"
      }`}
      aria-label="J-Tech Absolute — หน้าหลัก"
    >
      <Image
        src={logoSrc}
        alt="J-Tech Absolute Security Services"
        width={400}
        height={520}
        priority={isHeader}
        className={
          isHeader
            ? "h-11 w-auto object-contain drop-shadow-md sm:h-[3.25rem]"
            : "h-16 w-auto object-contain drop-shadow-md"
        }
        sizes={isHeader ? "72px" : "96px"}
        unoptimized={
          logoSrc.startsWith("/uploads/") ||
          logoSrc.includes("/uploads/") ||
          logoSrc.endsWith(".png")
        }
      />
      {!isHeader ? (
        <span className="hidden min-w-0 sm:block">
          <span className="block text-sm font-semibold tracking-wide text-white">
            J-Tech Absolute
          </span>
          <span className="block text-xs text-white/55">
            Security Services
          </span>
        </span>
      ) : null}
    </Link>
  );
}
