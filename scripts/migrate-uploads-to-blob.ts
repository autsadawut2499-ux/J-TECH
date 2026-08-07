/**
 * Migrate local /uploads/* URLs in MongoDB → Vercel Blob
 *
 * Usage:
 *   npm run migrate:blob
 *
 * Requires:
 *   - BLOB_READ_WRITE_TOKEN in .env.local
 *   - MONGODB_URI in .env.local
 *   - Local files under public/uploads still present
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import mongoose from "mongoose";
import { uploadLocalFileToBlob } from "../lib/image";
import { isLocalUploadUrl } from "../lib/media-url";

function loadEnv() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([^#][^=]+)=(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    const value = match[2].trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnv();

async function migrateUrl(
  url: string,
  cache: Map<string, string>,
): Promise<string> {
  const clean = url.split("?")[0] || url;
  if (!isLocalUploadUrl(clean)) return url;
  if (cache.has(clean)) return cache.get(clean)!;

  const localPath = resolve(process.cwd(), "public", clean.replace(/^\//, ""));
  if (!existsSync(localPath)) {
    console.warn(`  missing file: ${clean}`);
    return url;
  }

  const blobUrl = await uploadLocalFileToBlob(clean);
  cache.set(clean, blobUrl);
  console.log(`  ${clean} -> ${blobUrl}`);
  return blobUrl;
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Set BLOB_READ_WRITE_TOKEN in .env.local first");
  }
  if (!process.env.MONGODB_URI) {
    throw new Error("Set MONGODB_URI in .env.local first");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db!;
  const cache = new Map<string, string>();
  let updated = 0;

  const siteAssets = db.collection("siteassets");
  const assets = await siteAssets
    .find({ url: { $regex: "^/uploads/" } })
    .toArray();
  console.log(`SiteAsset rows with /uploads: ${assets.length}`);
  for (const row of assets) {
    const next = await migrateUrl(String(row.url || ""), cache);
    if (next !== row.url) {
      await siteAssets.updateOne({ _id: row._id }, { $set: { url: next } });
      updated += 1;
    }
  }

  const projects = db.collection("projects");
  const projectRows = await projects.find({}).toArray();
  console.log(`Projects: ${projectRows.length}`);
  for (const row of projectRows) {
    const $set: Record<string, unknown> = {};
    if (isLocalUploadUrl(row.coverUrl)) {
      $set.coverUrl = await migrateUrl(String(row.coverUrl), cache);
    }
    if (Array.isArray(row.images)) {
      $set.images = await Promise.all(
        row.images.map(
          async (image: { url?: string; alt?: string; sortOrder?: number }) => ({
            ...image,
            url: isLocalUploadUrl(image.url)
              ? await migrateUrl(String(image.url), cache)
              : image.url,
          }),
        ),
      );
    }
    if (Array.isArray(row.blocks)) {
      $set.blocks = await Promise.all(
        row.blocks.map(async (block: { imageUrl?: string }) => ({
          ...block,
          imageUrl: isLocalUploadUrl(block.imageUrl)
            ? await migrateUrl(String(block.imageUrl), cache)
            : block.imageUrl,
        })),
      );
    }
    if (Object.keys($set).length) {
      await projects.updateOne({ _id: row._id }, { $set });
      updated += 1;
      console.log(`  project ${row.slug} updated`);
    }
  }

  const articles = db.collection("articles");
  const articleRows = await articles.find({}).toArray();
  console.log(`Articles: ${articleRows.length}`);
  for (const row of articleRows) {
    const $set: Record<string, unknown> = {};
    if (isLocalUploadUrl(row.coverUrl)) {
      $set.coverUrl = await migrateUrl(String(row.coverUrl), cache);
    }
    if (Array.isArray(row.blocks)) {
      $set.blocks = await Promise.all(
        row.blocks.map(async (block: { imageUrl?: string }) => ({
          ...block,
          imageUrl: isLocalUploadUrl(block.imageUrl)
            ? await migrateUrl(String(block.imageUrl), cache)
            : block.imageUrl,
        })),
      );
    }
    if (Object.keys($set).length) {
      await articles.updateOne({ _id: row._id }, { $set });
      updated += 1;
      console.log(`  article ${row.slug} updated`);
    }
  }

  console.log(
    `Done. Documents touched: ${updated}. Unique files: ${cache.size}`,
  );
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
