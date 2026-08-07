import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { signOut } from "@/lib/auth";

/**
 * Auth ตรวจแล้วที่ middleware — ไม่เรียก auth() ซ้ำทุกเมนู
 * เพื่อให้สลับหน้าแอดมินเร็วขึ้น
 */
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  async function signOutAction() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <AdminSidebar signOutAction={signOutAction} />

      <div className="lg:pl-[272px]">
        <main className="mx-auto min-h-screen max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
