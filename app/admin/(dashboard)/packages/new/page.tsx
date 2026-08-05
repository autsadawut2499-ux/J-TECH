import { PackageEditor } from "@/components/admin/PackageEditor";

export default function NewPackagePage() {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-[var(--foreground)]">
        เพิ่มแพ็กเกจ CCTV
      </h1>
      <PackageEditor />
    </div>
  );
}
