import { redirect } from "next/navigation";

/** Legacy path — รวมกับ /admin/quotes */
export default function AdminQuotationsPage() {
  redirect("/admin/quotes");
}
