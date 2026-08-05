import Link from "next/link";

type Props = {
  variant?: "light" | "dark";
  className?: string;
};

export function AdminLoginButton({
  variant = "light",
  className = "",
}: Props) {
  const styles =
    variant === "dark"
      ? "border-white/20 bg-white/5 text-white/55 hover:border-white/35 hover:bg-white/10 hover:text-white/80"
      : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:border-[var(--blue)]/40 hover:text-[var(--blue)]";

  return (
    <Link
      href="/admin/login"
      className={`inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium transition ${styles} ${className}`}
    >
      เข้าสู่ระบบแอดมิน
    </Link>
  );
}
