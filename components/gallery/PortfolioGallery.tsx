"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  GALLERY_FILTERS,
  categoryLabel,
  filterGallery,
  galleryPathForFilter,
  type GalleryFilterId,
  type GalleryImage,
} from "@/lib/work-gallery";
import { isUploadedMediaUrl } from "@/lib/media-url";

type Props = {
  images: GalleryImage[];
  initialFilter?: GalleryFilterId;
  showIntro?: boolean;
  /** จำกัดจำนวนการ์ดที่แสดง (เช่น หน้าแรก) — undefined = แสดงทั้งหมด */
  limit?: number;
  syncUrl?: boolean;
};

export function PortfolioGallery({
  images,
  initialFilter = "all",
  showIntro = true,
  limit,
  syncUrl = false,
}: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<GalleryFilterId>(initialFilter);
  const [prevInitialFilter, setPrevInitialFilter] = useState(initialFilter);

  if (initialFilter !== prevInitialFilter) {
    setPrevInitialFilter(initialFilter);
    setFilter(initialFilter);
  }

  function selectFilter(next: GalleryFilterId) {
    setFilter(next);
    if (!syncUrl) return;
    router.replace(galleryPathForFilter(next), { scroll: false });
  }

  const visible = useMemo(() => {
    const filtered = filterGallery(images, filter);
    return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  }, [images, filter, limit]);

  return (
    <div>
      {showIntro ? (
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[var(--orange)]">
            Portfolio / Gallery
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--foreground)] md:text-4xl">
            แกลเลอรี่ผลงาน
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
            รวมภาพงานติดตั้งกล้องวงจรปิด ไม้กั้นรถยนต์ และ Access Control
            กรองตามหมวดหมู่ได้ทันที
          </p>
        </div>
      ) : null}

      <div
        className={`flex flex-wrap gap-2 ${showIntro ? "mt-8" : "mt-0"}`}
        role="tablist"
        aria-label="กรองหมวดหมู่แกลเลอรี่"
      >
        {GALLERY_FILTERS.map((item) => {
          const active = filter === item.id;
          const count =
            item.id === "all"
              ? images.length
              : images.filter((img) => img.category === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectFilter(item.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[var(--blue)] text-white shadow-sm"
                  : "border border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:border-[var(--blue)] hover:text-[var(--blue)]"
              }`}
            >
              {item.label}
              <span
                className={`ml-1.5 text-xs ${
                  active ? "text-white/80" : "text-[var(--muted)]"
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--muted)]">
          ยังไม่มีภาพในหมวดนี้ — เพิ่มได้ที่แอดมิน → จัดการรูปภาพ → แกลเลอรี่ผลงาน
        </p>
      ) : (
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {visible.map((image) => {
            const uploaded = isUploadedMediaUrl(image.src);
            return (
              <li key={image.id} className="h-full">
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-sm transition hover:border-[var(--blue)]/40 hover:shadow-md">
                  <div className="relative aspect-video w-full overflow-hidden bg-[var(--panel-soft)]">
                    <Image
                      src={image.src}
                      alt={
                        image.alt?.trim() ||
                        `${image.caption} — ${categoryLabel(image.category)} | ผลงาน JT Absolute`
                      }
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      quality={75}
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--light-blue)] px-2 py-0.5 text-xs font-semibold text-[var(--blue)]">
                        {categoryLabel(image.category)}
                      </span>
                      {image.tag ? (
                        <span className="text-xs font-medium text-[var(--orange)]">
                          {image.tag}
                        </span>
                      ) : null}
                      {uploaded ? null : (
                        <span className="text-[10px] text-[var(--muted)]">
                          รูปตัวอย่าง
                        </span>
                      )}
                    </div>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--foreground)] sm:text-base">
                      {image.caption}
                    </h3>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
