import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import {
  CONTACT_PHONE_ENV,
  LINE_URL_ENV,
  normalizeLineUrl,
  type FloatingContactChannels,
} from "@/lib/site-contact";
import { QuoteSettings } from "@/models/QuoteSettings";

/** โหลดเบอร์โทร / Line / Emails จาก Admin settings (DB) → env → ว่าง (memo ต่อ request) */
export const getFloatingContactChannels = cache(
  async (): Promise<FloatingContactChannels> => {
    try {
      await connectDB();
      const settings = await QuoteSettings.findOne({ key: "default" })
        .select(
          "floatingContactPhone companyPhone lineOfficialUrl mainEmail salesEmail supportEmail"
        )
        .lean();
      const phone =
        settings?.floatingContactPhone?.trim() ||
        settings?.companyPhone?.trim() ||
        CONTACT_PHONE_ENV;
      const lineRaw = settings?.lineOfficialUrl?.trim() || LINE_URL_ENV;
      return {
        phone,
        lineUrl: normalizeLineUrl(lineRaw),
        mainEmail: settings?.mainEmail?.trim() || "info@jt-absolute.com",
        salesEmail: settings?.salesEmail?.trim() || "Sales@jt-absolute.com",
        supportEmail:
          settings?.supportEmail?.trim() || "Support@jt-absolute.com",
      };
    } catch {
      return {
        phone: CONTACT_PHONE_ENV,
        lineUrl: normalizeLineUrl(LINE_URL_ENV),
        mainEmail: "info@jt-absolute.com",
        salesEmail: "Sales@jt-absolute.com",
        supportEmail: "Support@jt-absolute.com",
      };
    }
  },
);
