const items = [
  {
    title: "ทีมงานมืออาชีพ",
    desc: "ประสบการณ์งานโรงงาน หมู่บ้าน และโครงการขนาดใหญ่ ทั้งระบบไอทีและความปลอดภัย",
  },
  {
    title: "คุ้มค่าชัดเจน",
    desc: "IT Outsource เริ่มต้น 4,990 บาท/เดือน ได้ทีมดูแลจริง ไม่จ่ายแพงเกินความจำเป็น",
  },
  {
    title: "คุมงบได้",
    desc: "วางแผนงานและงบประมาณล่วงหน้า รายงานโปร่งใส ปรับสเกลตามความต้องการองค์กร",
  },
];

export function WhyUs() {
  return (
    <section id="why-us" className="bg-[var(--light-blue)] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-[var(--orange)]">Why Us</p>
        <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
          ทำไมองค์กรเลือก เจที แอบโซลูท
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-[var(--blue)]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
