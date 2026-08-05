import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import {
  CONTACT_PHONE_ENV,
  LINE_URL_ENV,
  normalizeLineUrl,
  type FloatingContactChannels,
} from "@/lib/site-contact";
import { QuoteSettings } from "@/models/QuoteSettings";

/** โหลดเบอร์โทร / Line จาก Admin settings (DB) → env → ว่าง (memo ต่อ request) */
export const getFloatingContactChannels = cache(
  async (): Promise<FloatingContactChannels> => {
    try {
      await connectDB();
      const settings = await QuoteSettings.findOne({ key: "default" })
        .select("floatingContactPhone companyPhone lineOfficialUrl")
        .lean();
      const phone =
        settings?.floatingContactPhone?.trim() ||
        settings?.companyPhone?.trim() ||
        CONTACT_PHONE_ENV;
      const lineRaw = settings?.lineOfficialUrl?.trim() || LINE_URL_ENV;
      return {
        phone,
        lineUrl: normalizeLineUrl(lineRaw),
      };
    } catch {
      return {
        phone: CONTACT_PHONE_ENV,
        lineUrl: normalizeLineUrl(LINE_URL_ENV),
      };
    }
  },
);
