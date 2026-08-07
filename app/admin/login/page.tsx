"use client";

import { FormEvent, useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email: email.trim(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      return;
    }

    router.push(searchParams.get("callbackUrl") || "/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">อีเมลแอดมิน</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2.5 text-[var(--foreground)] outline-none focus:border-[var(--blue)]"
          placeholder="admin@jtech.local"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[var(--muted)]">รหัสผ่าน</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2.5 text-[var(--foreground)] outline-none focus:border-[var(--blue)]"
          placeholder="••••••••"
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading || !email.trim() || !password}
        className="btn-primary w-full rounded-lg px-4 py-3 font-semibold transition disabled:opacity-60"
      >
        {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-[var(--blue)]">
          เข้าสู่ระบบแอดมิน
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          ใช้อีเมลและรหัสผ่านแอดมินเพื่อเข้าหน้าจัดการหลังบ้าน JT Absolute
        </p>
        <Suspense
          fallback={<p className="mt-8 text-[var(--muted)]">กำลังโหลด...</p>}
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
