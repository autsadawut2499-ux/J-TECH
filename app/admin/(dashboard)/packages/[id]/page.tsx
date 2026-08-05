import { notFound } from "next/navigation";
import { PackageEditor } from "@/components/admin/PackageEditor";
import type { ContentBlock } from "@/lib/content-blocks";
import { connectDB } from "@/lib/mongodb";
import { CctvPackage } from "@/models/CctvPackage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditPackagePage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const pkg = await CctvPackage.findById(id).lean();
  if (!pkg) notFound();

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-[var(--foreground)]">
        แก้ไขแพ็กเกจ
      </h1>
      <PackageEditor
        id={String(pkg._id)}
        initial={{
          packageKey: pkg.packageKey,
          name: pkg.name,
          subtitle: pkg.subtitle || "",
          price: pkg.price,
          unit: pkg.unit || "บาท",
          note: pkg.note || "",
          badge: pkg.badge || "",
          featured: Boolean(pkg.featured),
          active: pkg.active !== false,
          sortOrder: pkg.sortOrder ?? 0,
          specs: (pkg.specs || []).map(
            (s: { label: string; value: string }) => ({
              label: s.label,
              value: s.value,
            }),
          ),
          features: pkg.features || [],
          blocks: ((pkg.blocks || []) as ContentBlock[]).map((block) => ({
            id: block.id,
            sortOrder: block.sortOrder ?? 0,
            heading: block.heading || "",
            text: block.text || "",
            imageUrl: block.imageUrl || "",
            imageAlt: block.imageAlt || "",
          })),
        }}
      />
    </div>
  );
}
