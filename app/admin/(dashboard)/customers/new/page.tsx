import { CustomerEditor } from "@/components/admin/CustomerEditor";

export default function NewCustomerPage() {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">เพิ่มลูกค้า</h1>
      <CustomerEditor />
    </div>
  );
}
