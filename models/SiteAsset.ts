import mongoose, { Schema, models, model } from "mongoose";

export const SITE_ASSET_GROUPS = [
  "banner",
  "brand",
  "service",
  "gallery",
  "project",
  "other",
] as const;

export type SiteAssetGroup = (typeof SITE_ASSET_GROUPS)[number];

export interface ISiteAsset {
  key: string;
  label: string;
  group: SiteAssetGroup;
  url: string;
  alt: string;
  category: string;
  caption: string;
  tag: string;
  sortOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SiteAssetSchema = new Schema<ISiteAsset>(
  {
    key: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    group: {
      type: String,
      enum: [...SITE_ASSET_GROUPS],
      default: "other",
    },
    url: { type: String, default: "" },
    alt: { type: String, default: "" },
    category: { type: String, default: "" },
    caption: { type: String, default: "" },
    tag: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/** Hot-reload ของ Next อาจเก็บ schema เก่าไว้ — บังคับ sync enum ทุกครั้ง */
function syncSiteAssetGroupEnum(schema: Schema) {
  const path = schema.path("group") as
    | (Schema.Types.String & {
        enumValues?: string[];
        validators?: Array<{ type?: string; enumValues?: string[] }>;
        options?: { enum?: string[] };
      })
    | undefined;
  if (!path) return;

  if (path.options) {
    path.options.enum = [...SITE_ASSET_GROUPS];
  }
  if (Array.isArray(path.enumValues)) {
    path.enumValues.splice(0, path.enumValues.length, ...SITE_ASSET_GROUPS);
  }
  if (Array.isArray(path.validators)) {
    for (const validator of path.validators) {
      if (validator?.type === "enum" && Array.isArray(validator.enumValues)) {
        validator.enumValues.splice(
          0,
          validator.enumValues.length,
          ...SITE_ASSET_GROUPS,
        );
      }
    }
  }
}

if (models.SiteAsset) {
  syncSiteAssetGroupEnum(models.SiteAsset.schema);
} else {
  syncSiteAssetGroupEnum(SiteAssetSchema);
}

export const SiteAsset =
  (models.SiteAsset as mongoose.Model<ISiteAsset>) ||
  model<ISiteAsset>("SiteAsset", SiteAssetSchema);
