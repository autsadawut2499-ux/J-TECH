import { FloatingContact } from "@/components/layout/FloatingContact";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { JsonLd } from "@/components/seo/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { getFloatingContactChannels } from "@/lib/site-contact.server";
import { getSiteAssetUrl } from "@/lib/site-assets";

/** ISR — รีเฟรชหลังแก้ในแอดมินผ่าน revalidatePublicSite() */
export const revalidate = 60;

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [logoSrc, contact] = await Promise.all([
    getSiteAssetUrl("logo", "/images/logo-jta-transparent.png"),
    getFloatingContactChannels(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <Header logoSrc={logoSrc} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer
        logoSrc={logoSrc}
        phone={contact.phone}
        lineUrl={contact.lineUrl}
        mainEmail={contact.mainEmail}
        salesEmail={contact.salesEmail}
        supportEmail={contact.supportEmail}
      />
      <FloatingContact phone={contact.phone} lineUrl={contact.lineUrl} />
    </div>
  );
}
