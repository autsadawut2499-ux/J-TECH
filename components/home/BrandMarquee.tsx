const brands = [
  {
    name: "Hikvision",
    className: "font-sans text-[1.35rem] font-bold tracking-[0.08em] uppercase",
  },
  {
    name: "Uniview",
    className: "font-sans text-[1.4rem] font-semibold tracking-[0.12em] uppercase",
  },
  {
    name: "HiLook",
    className: "font-sans text-[1.45rem] font-bold tracking-tight",
  },
  {
    name: "Axis",
    className: "font-serif text-[1.55rem] font-bold tracking-[0.02em]",
  },
  {
    name: "ZKTeco",
    className: "font-sans text-[1.35rem] font-extrabold tracking-[0.04em]",
  },
  {
    name: "HIP",
    className: "font-sans text-[1.6rem] font-black tracking-[0.2em]",
  },
  {
    name: "Vivotek",
    className: "font-sans text-[1.35rem] font-semibold tracking-[0.06em]",
  },
  {
    name: "Bosch",
    className: "font-sans text-[1.5rem] font-bold tracking-[0.18em] uppercase",
  },
  {
    name: "Honeywell",
    className: "font-sans text-[1.25rem] font-semibold tracking-[0.14em] uppercase",
  },
  {
    name: "Dahua",
    className: "font-sans text-[1.4rem] font-bold tracking-[0.1em] uppercase",
  },
] as const;

function BrandRow({
  idPrefix,
  ariaHidden = false,
}: {
  idPrefix: string;
  ariaHidden?: boolean;
}) {
  return (
    <ul
      className="brand-marquee-row flex shrink-0 list-none flex-nowrap items-center"
      aria-hidden={ariaHidden || undefined}
    >
      {brands.map((brand) => (
        <li
          key={`${idPrefix}-${brand.name}`}
          className="brand-marquee-item flex h-16 shrink-0 items-center justify-center px-8 sm:px-10"
          title={brand.name}
        >
          <span
            className={`brand-marquee-logo select-none whitespace-nowrap text-[#8b95a5] ${brand.className}`}
          >
            {brand.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BrandMarquee() {
  return (
    <section
      aria-label="แบรนด์พันธมิตรและอุปกรณ์ที่เราใช้งาน"
      className="border-y border-[var(--line)] bg-[var(--background)] py-8 sm:py-10"
    >
      <div className="mx-auto mb-5 max-w-6xl px-5 text-center sm:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
          Trusted Brands
        </p>
        <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)] sm:text-xl">
          แบรนด์ชั้นนำด้าน Security & Access Control
        </h2>
      </div>

      <div className="brand-marquee relative w-full overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white to-transparent sm:w-20"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white to-transparent sm:w-20"
          aria-hidden
        />

        {/* Two identical rows = seamless loop at translateX(-50%) */}
        <div className="brand-marquee-track flex w-max flex-nowrap items-center">
          <BrandRow idPrefix="a" />
          <BrandRow idPrefix="b" ariaHidden />
        </div>
      </div>
    </section>
  );
}
