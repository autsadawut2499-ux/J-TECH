import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Appointment } from "@/models/Appointment";
import { Article } from "@/models/Article";
import { Customer } from "@/models/Customer";
import { Invoice } from "@/models/Invoice";
import { Lead } from "@/models/Lead";
import { Project } from "@/models/Project";
import { Quotation } from "@/models/Quotation";
import { RemoteClient } from "@/models/RemoteClient";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  await connectDB();
  const [
    customerCount,
    appointmentCount,
    quotationCount,
    invoiceCount,
    articleCount,
    projectCount,
    leadCount,
    remoteCount,
  ] = await Promise.all([
    Customer.countDocuments(),
    Appointment.countDocuments({ status: { $in: ["scheduled", "confirmed"] } }),
    Quotation.countDocuments(),
    Invoice.countDocuments(),
    Article.countDocuments(),
    Project.countDocuments(),
    Lead.countDocuments(),
    RemoteClient.countDocuments(),
  ]);

  const crmCards = [
    {
      href: "/admin/leads",
      label: "ลูกค้าสนใจจากเว็บ",
      count: leadCount,
      desc: "ฟอร์มติดต่อ / ใบเสนอราคาจากหน้าเว็บ",
    },
    {
      href: "/admin/boq",
      label: "คำนวณต้นทุน",
      count: quotationCount,
      desc: "เครื่องมือภายในดูต้นทุนก่อนออกใบเสนอราคา",
    },
    {
      href: "/admin/customers",
      label: "รายชื่อลูกค้า",
      count: customerCount,
      desc: "สถานะติดต่อและรายละเอียดงาน",
    },
    {
      href: "/admin/remote-support",
      label: "รีโมท / AnyDesk",
      count: remoteCount,
      desc: "AnyDesk ID และเปิดรีโมทลูกค้าด่วน",
    },
    {
      href: "/admin/appointments",
      label: "นัดหมายรอดำเนินการ",
      count: appointmentCount,
      desc: "คิวสำรวจ / ติดตั้ง / เข้าพบ",
    },
    {
      href: "/admin/quotes",
      label: "ใบเสนอราคา",
      count: quotationCount,
      desc: "สร้างและติดตามใบเสนอราคา",
    },
    {
      href: "/admin/invoices",
      label: "บิล / ใบเสร็จ",
      count: invoiceCount,
      desc: "ออกเอกสารรับเงินหรือส่งของ",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-[var(--foreground)]">แดชบอร์ด</h1>
      <p className="mt-2 text-[var(--muted)]">
        ศูนย์จัดการงานขายและเนื้อหาเว็บไซต์ JT Absolute
      </p>

      <h2 className="mt-8 text-lg font-semibold">งานขาย / หลังบ้าน</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {crmCards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[var(--orange)]/40 hover:shadow-md"
          >
            <p className="text-sm text-[var(--muted)]">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-[var(--orange)]">
              {card.count}
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">{card.desc}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold">เนื้อหาเว็บไซต์</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/articles"
          className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[var(--blue)]/40 hover:shadow-md"
        >
          <p className="text-sm text-[var(--muted)]">บทความ</p>
          <p className="mt-2 text-3xl font-bold text-[var(--blue)]">
            {articleCount}
          </p>
        </Link>
        <Link
          href="/admin/projects"
          className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[var(--blue)]/40 hover:shadow-md"
        >
          <p className="text-sm text-[var(--muted)]">ผลงานและความสำเร็จ</p>
          <p className="mt-2 text-3xl font-bold text-[var(--blue)]">
            {projectCount}
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            จัดการการ์ดโครงการบนหน้าแรก
          </p>
        </Link>
        <Link
          href="/admin/leads"
          className="rounded-xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[var(--blue)]/40 hover:shadow-md"
        >
          <p className="text-sm text-[var(--muted)]">ลูกค้าสนใจจากเว็บ</p>
          <p className="mt-2 text-3xl font-bold text-[var(--blue)]">
            {leadCount}
          </p>
          <p className="mt-2 text-xs text-[var(--muted)]">
            ดูและจัดการข้อมูลจากฟอร์มติดต่อ
          </p>
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/customers/new"
          className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          + เพิ่มลูกค้า
        </Link>
        <Link
          href="/admin/boq"
          className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          คำนวณต้นทุน
        </Link>
        <Link
          href="/admin/boq/products"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          จัดการสินค้า
        </Link>
        <Link
          href="/admin/quotes/new"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          สร้างใบเสนอราคา
        </Link>
        <Link
          href="/admin/invoices/new"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          ออกบิล/ใบเสร็จ
        </Link>
        <Link
          href="/admin/remote-support"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          รีโมท / AnyDesk
        </Link>
        <Link
          href="/admin/appointments"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          ตารางนัดหมาย
        </Link>
        <Link
          href="/admin/projects"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          จัดการผลงานและความสำเร็จ
        </Link>
        <Link
          href="/admin/media"
          className="btn-secondary rounded-lg px-4 py-2.5 text-sm font-semibold"
        >
          จัดการรูปภาพ
        </Link>
      </div>
    </div>
  );
}
