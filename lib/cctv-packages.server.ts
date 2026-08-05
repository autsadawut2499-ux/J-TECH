import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import {
  defaultCctvPackages,
  type CctvPackageData,
} from "@/lib/cctv-packages";
import { normalizeContentBlocks } from "@/lib/content-blocks";
import { CctvPackage } from "@/models/CctvPackage";

/** แพ็กเกจ CCTV สำหรับหน้าแรก — memo ต่อ request */
export const getHomeCctvPackages = cache(
  async (): Promise<CctvPackageData[]> => {
    try {
      await connectDB();
      const rows = await CctvPackage.find({ active: true })
        .select(
          "packageKey name subtitle price unit note badge featured active sortOrder specs features blocks",
        )
        .sort({ sortOrder: 1 })
        .lean();

      if (!rows.length) return defaultCctvPackages;

      return rows.map((pkg) => ({
        id: pkg.packageKey || String(pkg._id),
        packageKey: pkg.packageKey,
        name: pkg.name,
        subtitle: pkg.subtitle || "",
        price: pkg.price,
        unit: pkg.unit || "บาท",
        note: pkg.note || "",
        badge: pkg.badge || "",
        featured: Boolean(pkg.featured),
        active: Boolean(pkg.active),
        sortOrder: pkg.sortOrder ?? 0,
        specs: (pkg.specs || []).map((s: { label: string; value: string }) => ({
          label: s.label,
          value: s.value,
        })),
        features: pkg.features || [],
        blocks: normalizeContentBlocks(pkg.blocks),
      }));
    } catch {
      return defaultCctvPackages;
    }
  },
);
