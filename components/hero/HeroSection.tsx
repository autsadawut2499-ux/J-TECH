import Image from "next/image";
import { HeroCopy } from "@/components/hero/HeroCopy";

type Props = {
  heroSrc?: string;
};

const DEFAULT_HERO = "/images/hero-smart-city-hd.webp";

export function HeroSection({ heroSrc = DEFAULT_HERO }: Props) {
  return (
    <section className="relative w-full overflow-hidden bg-[#0a1a33]">
      <div className="relative min-h-[100svh] w-full">
        <div className="hero-media absolute inset-0 z-0">
          <Image
            src={heroSrc}
            alt="JT Absolute smart city skyline — CCTV network and security infrastructure"
            fill
            priority
            quality={80}
            sizes="100vw"
            className="hero-cityscape object-cover object-[52%_36%] sm:object-[50%_34%] lg:object-[48%_32%]"
          />
        </div>

        {/* Readability overlays — keep brand text clear on bright daytime skyline */}
        <div
          className="absolute inset-0 z-[2] bg-[rgba(4,12,28,0.42)] sm:bg-[rgba(4,12,28,0.36)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-[2] bg-[linear-gradient(90deg,rgba(2,10,24,0.55)_0%,rgba(2,10,24,0.28)_45%,rgba(2,10,24,0.1)_72%,transparent_100%)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 z-[2] bg-[linear-gradient(180deg,rgba(2,10,24,0.28)_0%,transparent_28%,rgba(2,10,24,0.3)_100%)]"
          aria-hidden
        />

        <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-center px-5 pt-40 pb-20 sm:px-8 sm:pt-44 sm:pb-24 lg:pt-48 lg:pb-28">
          <HeroCopy />
        </div>
      </div>
    </section>
  );
}
