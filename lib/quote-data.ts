import { connectDB } from "@/lib/mongodb";
import {
  defaultQuoteItems,
  defaultQuoteSettings,
} from "@/lib/quote-defaults";
import type { QuoteCatalogItem } from "@/lib/quote-calc";
import { QuoteItem } from "@/models/QuoteItem";
import { QuoteSettings } from "@/models/QuoteSettings";

export type QuoteSettingsData = typeof defaultQuoteSettings;

/** ย้ายหมวดสินค้าเดิมให้ตรง 6 หมวด BOQ หลัก (ไม่ทับราคา) */
const BOQ_CATEGORY_MIGRATIONS: Record<string, string> = {
  "sec-poe-8": "power",
  "sec-poe-16": "power",
  "power-psu-12v": "power",
  "power-ups": "power",
  "cable-power-2x1": "cable",
  "cable-power-2x15": "cable",
  "sec-alarm": "security",
  "svc-installation": "labor",
  "svc-wiring": "labor",
  "svc-commissioning": "labor",
};

/** เพิ่มรายการ BOQ ที่ยังไม่มีในฐานข้อมูล — เรียกจาก Admin / เมื่อแคตตาล็อกว่าง */
export async function ensureBoqCatalog() {
  await connectDB();
  const ops = defaultQuoteItems.map((item) => ({
    updateOne: {
      filter: { itemKey: item.itemKey },
      update: {
        $setOnInsert: {
          itemKey: item.itemKey,
          category: item.category,
          name: item.name,
          description: item.description,
          unitPrice: item.unitPrice,
          unit: item.unit,
          minQty: item.minQty,
          maxQty: item.maxQty,
          step: item.step,
          defaultQty: item.defaultQty,
          allowQuantity: item.allowQuantity,
          selection: item.selection,
          active: item.active,
          sortOrder: item.sortOrder,
        },
      },
      upsert: true,
    },
  }));
  if (ops.length) {
    await QuoteItem.bulkWrite(ops, { ordered: false });
  }

  const migrations = Object.entries(BOQ_CATEGORY_MIGRATIONS).map(
    ([itemKey, category]) => ({
      updateOne: {
        filter: { itemKey },
        update: { $set: { category } },
      },
    }),
  );
  if (migrations.length) {
    await QuoteItem.bulkWrite(migrations, { ordered: false });
  }
}

export async function getQuoteCatalog(): Promise<{
  items: QuoteCatalogItem[];
  settings: QuoteSettingsData;
}> {
  try {
    await connectDB();
    const [initialRows, settingsDoc] = await Promise.all([
      QuoteItem.find({ active: true })
        .select(
          "itemKey category name description unitPrice unit minQty maxQty step defaultQty allowQuantity selection active sortOrder",
        )
        .sort({ sortOrder: 1 })
        .lean(),
      QuoteSettings.findOne({ key: "default" }).lean(),
    ]);

    // Seed เฉพาะเมื่อยังไม่มีรายการ — ไม่รัน upsert ทุกครั้งที่เปิด /quote
    let rows = initialRows;
    if (!rows.length) {
      await ensureBoqCatalog();
      rows = await QuoteItem.find({ active: true })
        .select(
          "itemKey category name description unitPrice unit minQty maxQty step defaultQty allowQuantity selection active sortOrder",
        )
        .sort({ sortOrder: 1 })
        .lean();
    }

    const items: QuoteCatalogItem[] =
      rows.length > 0
        ? rows.map((item) => ({
            itemKey: item.itemKey,
            category: item.category,
            name: item.name,
            description: item.description || "",
            unitPrice: item.unitPrice,
            unit: item.unit,
            minQty: item.minQty,
            maxQty: item.maxQty,
            step: item.step,
            defaultQty: item.defaultQty,
            allowQuantity: item.allowQuantity,
            selection: item.selection,
            active: item.active,
            sortOrder: item.sortOrder,
          }))
        : defaultQuoteItems;

    const settings: QuoteSettingsData = settingsDoc
      ? {
          key: "default",
          vatPercent: settingsDoc.vatPercent,
          companyName: settingsDoc.companyName,
          companyAddress: settingsDoc.companyAddress || "",
          companyTaxId: settingsDoc.companyTaxId || "",
          companyPhone: settingsDoc.companyPhone || "",
          companyEmail: settingsDoc.companyEmail || "",
          issuerName: settingsDoc.issuerName || settingsDoc.companyName || "",
          bankName: settingsDoc.bankName || "",
          bankAccountName:
            settingsDoc.bankAccountName || settingsDoc.companyName || "",
          bankAccountNumber: settingsDoc.bankAccountNumber || "",
          floatingContactPhone: settingsDoc.floatingContactPhone || "",
          lineOfficialUrl: settingsDoc.lineOfficialUrl || "",
          quotePrefix: settingsDoc.quotePrefix || "JTQ",
          validityDays: settingsDoc.validityDays ?? 30,
          footerNote: settingsDoc.footerNote || "",
          introNote: settingsDoc.introNote || "",
        }
      : defaultQuoteSettings;

    return { items, settings };
  } catch {
    return { items: defaultQuoteItems, settings: defaultQuoteSettings };
  }
}
