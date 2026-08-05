"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.08,
    },
  },
};

const lineUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const wordRow: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.045,
    },
  },
};

const wordIn: Variants = {
  hidden: { opacity: 0, y: 22, x: -10, filter: "blur(5px)" },
  show: {
    opacity: 1,
    y: 0,
    x: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const instant: Variants = {
  hidden: { opacity: 1, y: 0, x: 0, filter: "blur(0px)" },
  show: { opacity: 1, y: 0, x: 0, filter: "blur(0px)" },
};

type RevealWordProps = {
  text: string;
  variants: Variants;
  highlight?: boolean;
};

function RevealWord({ text, variants, highlight }: RevealWordProps) {
  return (
    <motion.span
      variants={variants}
      className={`inline-block ${highlight ? "text-[#b8e0ff]" : ""}`}
    >
      {text}
    </motion.span>
  );
}

export function HeroCopy() {
  const reduceMotion = useReducedMotion();
  const line = reduceMotion ? instant : lineUp;
  const words = reduceMotion ? instant : wordIn;
  const row = reduceMotion ? instant : wordRow;

  return (
    <motion.div
      className="max-w-xl text-left lg:max-w-2xl"
      variants={reduceMotion ? undefined : container}
      initial="hidden"
      animate="show"
    >
      <motion.p
        variants={line}
        className="hero-text-shadow mb-4 inline-flex items-center gap-2 text-sm font-medium tracking-wide text-[var(--orange-bright)] sm:text-base"
      >
        <span className="h-px w-8 bg-[var(--orange-bright)]" />
        บริษัท เจที แอบโซลูท จำกัด
      </motion.p>

      <motion.h1
        variants={row}
        className="hero-text-shadow text-balance text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-[3.35rem] lg:leading-[1.15]"
      >
        <span className="inline-flex flex-wrap gap-x-[0.35em] gap-y-1">
          <RevealWord text="ยกระดับ" variants={words} />
          <RevealWord text="ระบบไอทีองค์กร" variants={words} />
          <RevealWord text="ให้เสถียร" variants={words} />
          <RevealWord text="ปลอดภัย" variants={words} highlight />
          <RevealWord text="ไร้สะดุด" variants={words} />
        </span>
      </motion.h1>

      <motion.p
        variants={line}
        className="hero-text-shadow mt-5 max-w-lg text-base leading-relaxed text-white/95 sm:text-lg"
      >
        IT Outsource สำหรับองค์กร/โครงการ เริ่มต้นเพียง{" "}
        <span className="font-semibold text-[var(--orange-bright)]">
          4,990 บาท/เดือน
        </span>{" "}
        พร้อมงานติดตั้ง CCTV, ไม้กั้นรถยนต์ และ Access Control ครบวงจร
      </motion.p>

      <motion.div
        variants={line}
        className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <Link href="/services" className="hero-btn hero-btn--primary">
          <span className="hero-btn__label">ดูบริการทั้งหมด</span>
        </Link>
        <Link href="/#contact" className="hero-btn hero-btn--ghost">
          <span className="hero-btn__label">ติดต่อเรา</span>
        </Link>
      </motion.div>
    </motion.div>
  );
}
