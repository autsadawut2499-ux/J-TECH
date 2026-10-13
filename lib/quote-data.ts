import { connectDB } from "@/lib/mongodb";
import {
  defaultQuoteItems,
  defaultQuoteSettings,
} from "@/lib/quote-defaults";
import type { QuoteCatalogItem } from "@/lib/quote-calc";
import { QuoteItem } from "@/models/QuoteItem";
import { QuoteSettings, type IQuoteSettings } from "@/models/QuoteSettings";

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

function mapSettingsDoc(
  settingsDoc: Partial<IQuoteSettings> | null | undefined,
): QuoteSettingsData {
  if (!settingsDoc) return defaultQuoteSettings;
  return {
    key: "default",
    vatPercent: settingsDoc.vatPercent ?? defaultQuoteSettings.vatPercent,
    companyName: settingsDoc.companyName || defaultQuoteSettings.companyName,
    companyAddress: settingsDoc.companyAddress || "",
    companyTaxId: settingsDoc.companyTaxId || "",
    companyPhone: settingsDoc.companyPhone || "",
    companyEmail: settingsDoc.companyEmail || "",
    mainEmail: settingsDoc.mainEmail || defaultQuoteSettings.mainEmail,
    salesEmail: settingsDoc.salesEmail || defaultQuoteSettings.salesEmail,
    supportEmail:
      settingsDoc.supportEmail || defaultQuoteSettings.supportEmail,
    issuerName:
      settingsDoc.issuerName ||
      settingsDoc.companyName ||
      defaultQuoteSettings.companyName,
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
  };
}

/** อ่านตั้งค่าใบเสนอราคาอย่างเดียว — ไม่โหลดแคตตาล็อกสินค้าทั้งชุด */
export async function getQuoteSettings(): Promise<QuoteSettingsData> {
  try {
    await connectDB();
    const settingsDoc = await QuoteSettings.findOne({ key: "default" }).lean();
    return mapSettingsDoc(settingsDoc);
  } catch {
    return defaultQuoteSettings;
  }
}

/**
 * เพิ่มรายการ BOQ ที่ยังไม่มีในฐานข้อมูล
 * Fast path: ถ้ามีครบทุก itemKey แล้ว — ไม่ bulkWrite
 */
export async function ensureBoqCatalog() {
  await connectDB();
  const existingKeys = new Set(await QuoteItem.distinct("itemKey"));
  const missing = defaultQuoteItems.filter(
    (item) => !existingKeys.has(item.itemKey),
  );

  if (missing.length) {
    const ops = missing.map((item) => ({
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
    await QuoteItem.bulkWrite(ops, { ordered: false });
  }

  // migrate หมวดเก่าเฉพาะเมื่อยังมี item ที่หมวดไม่ตรงเป้า
  const needsMigration = await QuoteItem.exists({
    $or: Object.entries(BOQ_CATEGORY_MIGRATIONS).map(([itemKey, category]) => ({
      itemKey,
      category: { $ne: category },
    })),
  });
  if (!needsMigration) return;

  const migrations = Object.entries(BOQ_CATEGORY_MIGRATIONS).map(
    ([itemKey, category]) => ({
      updateOne: {
        filter: { itemKey, category: { $ne: category } },
        update: { $set: { category } },
      },
    }),
  );
  await QuoteItem.bulkWrite(migrations, { ordered: false });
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

    return { items, settings: mapSettingsDoc(settingsDoc) };
  } catch {
    return { items: defaultQuoteItems, settings: defaultQuoteSettings };
  }
}
