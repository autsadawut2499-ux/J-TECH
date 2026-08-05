import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import { SessionProvider } from "@/components/providers/SessionProvider";
import {
  DEFAULT_OG_IMAGE,
  SITE_LEGAL_NAME,
  SITE_NAME,
  SITE_NAME_EN,
  absoluteUrl,
  getSiteUrl,
} from "@/lib/seo";
import "./globals.css";

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a1a33",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} | IT Outsource 4,990 บาท/เดือน · CCTV · Gate Barrier`,
    template: `%s | ${SITE_NAME_EN}`,
  },
  description:
    `${SITE_LEGAL_NAME} — ยกระดับระบบไอทีองค์กรให้เสถียร ปลอดภัย ไร้สะดุด IT Outsource เริ่มต้น 4,990 บาท/เดือน พร้อม CCTV, Access Control, Gate Barrier`,
  applicationName: SITE_NAME_EN,
  authors: [{ name: SITE_LEGAL_NAME }],
  creator: SITE_LEGAL_NAME,
  publisher: SITE_LEGAL_NAME,
  keywords: [
    "IT Outsource",
    "CCTV",
    "Gate Barrier",
    "Access Control",
    "เจที แอบโซลูท",
    "JT Absolute",
    "J-TECH",
    "ติดตั้งกล้องวงจรปิด",
    "ไอทีองค์กร",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: `${SITE_NAME} | IT Outsource เริ่มต้น 4,990 บาท/เดือน`,
    description:
      "บริการ IT Outsource, CCTV, ไม้กั้น และ Access Control สำหรับองค์กร/โครงการ",
    url: absoluteUrl("/"),
    siteName: SITE_NAME,
    locale: "th_TH",
    type: "website",
    images: [
      {
        url: absoluteUrl(DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — IT Outsource CCTV Gate Barrier`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | IT Outsource เริ่มต้น 4,990 บาท/เดือน`,
    description:
      "บริการ IT Outsource, CCTV, ไม้กั้น และ Access Control สำหรับองค์กร/โครงการ",
    images: [absoluteUrl(DEFAULT_OG_IMAGE)],
  },
  formatDetection: {
    telephone: true,
    email: false,
    address: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} h-full antialiased`}>
      <body className="min-h-full bg-background font-sans text-foreground">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
