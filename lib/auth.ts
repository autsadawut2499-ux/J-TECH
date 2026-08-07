import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

function adminEmail() {
  return (process.env.ADMIN_EMAIL?.trim() || "admin@jtech.local").toLowerCase();
}

function adminPin() {
  return process.env.ADMIN_PIN?.trim() || "";
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || "";
}

function authSecret() {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    undefined
  );
}

async function verifyPasswordLogin(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  // 1) MongoDB User (จาก seed / แอดมินเดิม)
  try {
    await connectDB();
    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (user?.passwordHash) {
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (ok) {
        return {
          id: String(user._id),
          email: user.email,
          role: "admin" as const,
        };
      }
    }
  } catch {
    // ถ้า DB ล้มเหลว ลองเทียบกับ env ด้านล่าง
  }

  // 2) ENV fallback — รองรับรหัสเดิมบน Vercel โดยไม่พึ่ง seed
  const envEmail = adminEmail();
  const envPassword = adminPassword();
  if (
    envEmail &&
    envPassword &&
    normalizedEmail === envEmail &&
    password === envPassword
  ) {
    return {
      id: "admin",
      email: envEmail,
      role: "admin" as const,
    };
  }

  return null;
}

function verifyPinLogin(pin: string) {
  const expected = adminPin();
  // ถ้าระบุ ADMIN_PIN ไว้ ให้ใช้ค่านั้น — ถ้าไม่ตั้ง จะไม่เปิดทาง PIN (บังคับใช้รหัสผ่าน)
  if (!expected) return null;
  if (pin.trim() !== expected) return null;
  return {
    id: "admin",
    email: adminEmail(),
    role: "admin" as const,
  };
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Admin Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        pin: { label: "PIN", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "");
        const password = String(credentials?.password ?? "");
        const pin = String(credentials?.pin ?? "");

        if (pin) {
          return verifyPinLogin(pin);
        }

        return verifyPasswordLogin(email, password);
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
  // จำเป็นบน Vercel / reverse proxy
  trustHost: true,
  secret: authSecret(),
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "admin";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
        session.user.id = token.sub ?? "";
      }
      return session;
    },
  },
});
