import { ProjectEditor } from "@/components/admin/ProjectEditor";

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">เพิ่มโครงการใหม่</h1>
      <p className="mb-6 text-sm text-[var(--muted)]">
        กรอกข้อมูลการ์ดผลงาน — จะแสดงในส่วน &quot;ผลงานและความสำเร็จ&quot; บนหน้าแรก
      </p>
      <ProjectEditor />
    </div>
  );
}
