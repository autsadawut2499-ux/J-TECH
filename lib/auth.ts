import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

/** รหัส PIN เข้าแอดมิน — ค่าเริ่มต้น 888888 หรือตั้งผ่าน ADMIN_PIN */
const ADMIN_PIN = process.env.ADMIN_PIN?.trim() || "888888";

function authSecret() {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.NEXTAUTH_SECRET?.trim() ||
    undefined
  );
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Admin PIN",
      credentials: {
        pin: { label: "PIN", type: "password" },
      },
      async authorize(credentials) {
        const pin = String(credentials?.pin ?? "").trim();
        if (!pin || pin !== ADMIN_PIN) return null;

        return {
          id: "admin",
          email: process.env.ADMIN_EMAIL?.trim() || "admin@jtech.local",
          role: "admin",
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
  },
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
