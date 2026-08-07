"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { readResponseJson } from "@/lib/api-json";
import { isUploadedMediaUrl } from "@/lib/media-url";

type Asset = {
  _id: string;
  key: string;
  label: string;
  group: string;
  url: string;
  alt: string;
  category: string;
  caption: string;
  tag: string;
  sortOrder: number;
  active: boolean;
};

const GROUP_ORDER = [
  "banner",
  "brand",
  "service",
  "other",
  "gallery",
  "project",
] as const;

const GROUP_LABELS: Record<string, string> = {
  banner: "แบนเนอร์ / ภาพหัวเว็บ",
  brand: "แบรนด์ / โลโก้",
  service: "บริการ",
  gallery: "แกลเลอรี่ผลงาน",
  project: "โครงการ / กรณีศึกษา",
  other: "ไฮไลต์ผลงาน",
};

const GROUP_HELP: Record<string, string> = {
  banner: "ภาพใหญ่หน้าแรกและแบนเนอร์หน้าภายใน",
  brand: "โลโก้ที่ใช้ในเมนูและท้ายเว็บ",
  service: "รูปประกอบการ์ดบริการในหน้าแรกและหน้าบริการ",
  gallery: "รูปในแกลเลอรี่ผลงานทุกหมวด",
  project: "ภาพปกและรูปประกอบของแต่ละโครงการ",
  other: "การ์ดไฮไลต์ผลงานบนหน้าแรก",
};

type Props = {
  initialAssets: Asset[];
  hints?: Record<string, string>;
};

function uploadFolderFor(group: string) {
  if (group === "gallery") return "gallery";
  if (group === "project") return "projects";
  return "site";
}

export function ImageManager({ initialAssets, hints = {} }: Props) {
  const router = useRouter();
  const [assets, setAssets] = useState(initialAssets);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dragOverId, setDragOverId] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [newCategory, setNewCategory] = useState("cctv");

  const groups = useMemo(() => {
    const present = new Set(assets.map((a) => a.group));
    return [
      "all",
      ...GROUP_ORDER.filter((g) => present.has(g)),
      ...Array.from(present).filter(
        (g) => !(GROUP_ORDER as readonly string[]).includes(g),
      ),
    ];
  }, [assets]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets
      .filter((a) => filter === "all" || a.group === filter)
      .filter((a) => {
        if (!q) return true;
        return (
          a.label.toLowerCase().includes(q) ||
          a.key.toLowerCase().includes(q) ||
          (hints[a.key] || "").toLowerCase().includes(q) ||
          (a.caption || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label));
  }, [assets, filter, query, hints]);

  const grouped = useMemo(() => {
    const map = new Map<string, Asset[]>();
    for (const asset of visible) {
      const list = map.get(asset.group) || [];
      list.push(asset);
      map.set(asset.group, list);
    }
    const ordered = [
      ...GROUP_ORDER.filter((g) => map.has(g)),
      ...Array.from(map.keys()).filter(
        (g) => !(GROUP_ORDER as readonly string[]).includes(g),
      ),
    ];
    return ordered.map((group) => ({ group, items: map.get(group) || [] }));
  }, [visible]);

  async function uploadForAsset(asset: Asset, file: File) {
    setBusyKey(asset._id);
    setError("");
    setMessage("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", uploadFolderFor(asset.group));
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const uploadData = await readResponseJson<{
        url?: string;
        error?: string;
      }>(uploadRes);
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "อัปโหลดไม่สำเร็จ");
      }

      const res = await fetch(`/api/site-assets/${asset._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: uploadData.url }),
      });
      const data = await readResponseJson<{ url?: string; error?: string }>(
        res,
      );
      if (!res.ok || !data.url) {
        throw new Error(data.error || "บันทึกไม่สำเร็จ");
      }

      setAssets((prev) =>
        prev.map((item) =>
          item._id === asset._id ? { ...item, url: data.url as string } : item,
        ),
      );
      setMessage(`อัปเดตรูป “${asset.label}” แล้ว — แสดงบนเว็บทันที`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyKey("");
      setDragOverId("");
    }
  }

  async function saveMeta(asset: Asset, patch: Partial<Asset>) {
    setBusyKey(asset._id);
    setError("");
    try {
      const res = await fetch(`/api/site-assets/${asset._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await readResponseJson<Partial<Asset> & { error?: string }>(
        res,
      );
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setAssets((prev) =>
        prev.map((item) =>
          item._id === asset._id ? { ...item, ...data } : item,
        ),
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyKey("");
    }
  }

  async function resetAsset(asset: Asset) {
    if (!confirm(`รีเซ็ต “${asset.label}” กลับเป็นรูปต้นฉบับ?`)) return;
    setBusyKey(asset._id);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/site-assets/${asset._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      const data = await readResponseJson<{ url?: string; error?: string }>(
        res,
      );
      if (!res.ok || !data.url) {
        throw new Error(data.error || "รีเซ็ตไม่สำเร็จ");
      }
      setAssets((prev) =>
        prev.map((item) =>
          item._id === asset._id ? { ...item, url: data.url! } : item,
        ),
      );
      setMessage(`รีเซ็ตรูป “${asset.label}” แล้ว`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyKey("");
    }
  }

  async function addGalleryItem() {
    const caption = newCaption.trim();
    if (!caption) {
      setError("กรุณาระบุชื่อ/คำอธิบายรูปแกลเลอรี่");
      return;
    }

    setBusyKey("new");
    setError("");
    try {
      const res = await fetch("/api/site-assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption, category: newCategory }),
      });
      const data = await readResponseJson<Asset & { error?: string }>(res);
      if (!res.ok || !data._id) {
        throw new Error(data.error || "สร้างไม่สำเร็จ");
      }
      setAssets((prev) => [...prev, data]);
      setFilter("gallery");
      setNewCaption("");
      setNewCategory("cctv");
      setMessage("เพิ่มสล็อตรูปแกลเลอรี่แล้ว — อัปโหลดรูปได้ทันที");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyKey("");
    }
  }

  async function removeCustom(asset: Asset) {
    if (!asset.key.startsWith("gallery:custom-")) return;
    if (!confirm("ลบรายการแกลเลอรี่นี้?")) return;
    setBusyKey(asset._id);
    try {
      const res = await fetch(`/api/site-assets/${asset._id}`, {
        method: "DELETE",
      });
      const data = await readResponseJson<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "ลบไม่สำเร็จ");
      setAssets((prev) => prev.filter((a) => a._id !== asset._id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setBusyKey("");
    }
  }

  return (
    <div>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อรูป / ตำแหน่งบนเว็บ..."
            className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-soft)] px-3 py-2 text-sm outline-none focus:border-[var(--blue)] lg:max-w-md"
          />
          <div className="flex flex-col gap-2 rounded-xl border border-dashed border-[var(--orange)]/40 bg-[var(--panel-soft)] p-3 sm:flex-row sm:items-end">
            <label className="min-w-0 flex-1 text-xs">
              <span className="mb-1 block text-[var(--muted)]">
                เพิ่มรูปแกลเลอรี่ — ชื่อ/คำอธิบาย
              </span>
              <input
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                placeholder="เช่น ติดตั้ง CCTV โรงงาน..."
                className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--blue)]"
              />
            </label>
            <label className="text-xs sm:w-52">
              <span className="mb-1 block text-[var(--muted)]">หมวดหมู่</span>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--blue)]"
              >
                <option value="cctv">กล้องวงจรปิด</option>
                <option value="gate-barrier">ไม้กั้นรถยนต์</option>
                <option value="access-control">Access Control</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => void addGalleryItem()}
              disabled={busyKey === "new"}
              className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60"
            >
              + เพิ่มสล็อต
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setFilter(g)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                filter === g
                  ? "bg-[var(--blue)] text-white"
                  : "border border-[var(--line)] bg-[var(--panel-soft)] text-[var(--muted)]"
              }`}
            >
              {g === "all" ? `ทั้งหมด (${assets.length})` : GROUP_LABELS[g] || g}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-[var(--muted)]">
        ลากวางไฟล์ลงบนการ์ด หรือกด “เปลี่ยนรูป” เพื่ออัปโหลดแทนที่ทันที
        รองรับ JPG / PNG / WebP
      </p>

      {message && (
        <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      {grouped.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--muted)]">ไม่พบรายการที่ตรงกับการค้นหา</p>
      ) : (
        <div className="mt-6 space-y-10">
          {grouped.map(({ group, items }) => (
            <section key={group}>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                  {GROUP_LABELS[group] || group}
                  <span className="ml-2 text-sm font-normal text-[var(--muted)]">
                    ({items.length})
                  </span>
                </h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {GROUP_HELP[group] || ""}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((asset) => {
                  const busy = busyKey === asset._id;
                  const dragging = dragOverId === asset._id;
                  return (
                    <article
                      key={asset._id}
                      className={`overflow-hidden rounded-xl border bg-[var(--panel)] shadow-sm transition ${
                        dragging
                          ? "border-[var(--blue)] ring-2 ring-[var(--blue)]/30"
                          : "border-[var(--line)]"
                      }`}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverId(asset._id);
                      }}
                      onDragLeave={() =>
                        setDragOverId((id) => (id === asset._id ? "" : id))
                      }
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file?.type.startsWith("image/")) {
                          void uploadForAsset(asset, file);
                        } else {
                          setError("กรุณาวางเฉพาะไฟล์รูปภาพ");
                          setDragOverId("");
                        }
                      }}
                    >
                      <div className="relative aspect-video bg-[var(--panel-soft)]">
                        {asset.url ? (
                          <Image
                            src={asset.url}
                            alt={asset.alt || asset.label}
                            fill
                            className="object-contain p-2"
                            sizes="(max-width: 768px) 100vw, 33vw"
                            unoptimized={
                              isUploadedMediaUrl(asset.url) ||
                              asset.url.endsWith(".webp") ||
                              asset.url.endsWith(".png")
                            }
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-sm text-[var(--muted)]">
                            ยังไม่มีรูป — วางไฟล์ที่นี่
                          </div>
                        )}
                        {busy && (
                          <div className="absolute inset-0 grid place-items-center bg-black/35 text-sm font-medium text-white">
                            กำลังอัปโหลด...
                          </div>
                        )}
                      </div>

                      <div className="space-y-3 p-4">
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--foreground)]">
                            {asset.label}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                            {hints[asset.key] || asset.key}
                          </p>
                        </div>

                        {asset.group === "gallery" && (
                          <div className="grid gap-2">
                            <input
                              defaultValue={asset.caption}
                              placeholder="คำอธิบาย"
                              className="w-full rounded-md border border-[var(--line)] bg-[var(--panel-soft)] px-2 py-1.5 text-xs"
                              onBlur={(e) => {
                                if (e.target.value !== asset.caption) {
                                  void saveMeta(asset, {
                                    caption: e.target.value,
                                    label: `แกลเลอรี่ · ${e.target.value}`,
                                  });
                                }
                              }}
                            />
                            {asset.key.startsWith("gallery:custom-") ? (
                              <select
                                defaultValue={asset.category || "cctv"}
                                className="w-full rounded-md border border-[var(--line)] bg-[var(--panel-soft)] px-2 py-1.5 text-xs"
                                onChange={(e) =>
                                  void saveMeta(asset, {
                                    category: e.target.value,
                                  })
                                }
                              >
                                <option value="cctv">กล้องวงจรปิด</option>
                                <option value="gate-barrier">ไม้กั้นรถยนต์</option>
                                <option value="access-control">
                                  Access Control
                                </option>
                              </select>
                            ) : (
                              <p className="rounded-md bg-[var(--panel-soft)] px-2 py-1.5 text-xs text-[var(--muted)]">
                                หมวดบนเว็บ:{" "}
                                {asset.key.includes("barrier")
                                  ? "ไม้กั้นรถยนต์"
                                  : asset.key.includes("access")
                                    ? "Access Control"
                                    : "กล้องวงจรปิด"}
                              </p>
                            )}
                          </div>
                        )}

                        <label className="btn-secondary inline-flex w-full cursor-pointer items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold">
                          {busy ? "กำลังอัปโหลด..." : "เปลี่ยนรูป"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={busy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void uploadForAsset(asset, file);
                              e.target.value = "";
                            }}
                          />
                        </label>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => void resetAsset(asset)}
                            disabled={busy}
                            className="flex-1 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-50"
                          >
                            รีเซ็ตต้นฉบับ
                          </button>
                          {asset.key.startsWith("gallery:custom-") && (
                            <button
                              type="button"
                              onClick={() => void removeCustom(asset)}
                              disabled={busy}
                              className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-600 disabled:opacity-50"
                            >
                              ลบ
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
