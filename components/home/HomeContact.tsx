import { ContactForm } from "@/components/forms/ContactForm";
import { AdminLoginButton } from "@/components/layout/AdminLoginButton";

export function HomeContact() {
  return (
    <section id="contact" className="bg-[var(--panel-soft)] px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-[var(--orange)]">
            Contact / ติดต่อเรา
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            ขอใบเสนอราคา หรือทักแชทได้เลย
          </h2>
          <p className="mt-3 text-[var(--muted)]">
            กรอกชื่อ ที่อยู่หน้างาน และเบอร์ติดต่อกลับ ทีม เจที แอบโซลูท
            จะติดต่อเพื่อประเมินงานโดยเร็ว
          </p>
          <div className="mt-8 space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 text-[var(--foreground)] shadow-sm">
            <p>
              <span className="font-medium text-[var(--blue)]">บริษัท:</span>{" "}
              เจที แอบโซลูท จำกัด
            </p>
            <p>
              <span className="font-medium text-[var(--blue)]">โทร:</span>{" "}
              <a href="tel:0841906030" className="hover:text-[var(--orange)]">
                084-1906030
              </a>
            </p>
            <p>
              <span className="font-medium text-[var(--blue)]">LINE ID:</span>{" "}
              @JTABSOLUTE
            </p>
            <a
              href="https://line.me/R/ti/p/@JTABSOLUTE"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 inline-flex rounded-lg px-4 py-2 text-sm font-semibold transition"
            >
              เปิดแชท LINE
            </a>
          </div>

          <div className="mt-6">
            <AdminLoginButton />
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <h3 className="text-xl font-semibold text-[var(--foreground)]">
            ติดต่อเรา เพื่อขอรับบริการ
          </h3>
          <p className="mt-2 text-sm text-[var(--muted)]">
            กรอกข้อมูลติดต่อกลับ ทีมงานจะติดต่อกลับโดยเร็วที่สุด
          </p>
          <div className="mt-6">
            <ContactForm source="landing" />
          </div>
        </div>
      </div>
    </section>
  );
}
