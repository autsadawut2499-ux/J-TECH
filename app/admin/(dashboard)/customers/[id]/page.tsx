import { notFound } from "next/navigation";
import { CustomerEditor } from "@/components/admin/CustomerEditor";
import { connectDB } from "@/lib/mongodb";
import { Customer } from "@/models/Customer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function EditCustomerPage({ params }: Props) {
  const { id } = await params;
  await connectDB();
  const customer = await Customer.findById(id).lean();
  if (!customer) notFound();

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">แก้ไขลูกค้า</h1>
      <CustomerEditor
        id={String(customer._id)}
        initial={{
          name: customer.name,
          company: customer.company || "",
          phone: customer.phone || "",
          email: customer.email || "",
          address: customer.address || "",
          status: customer.status,
          jobDetails: customer.jobDetails || "",
          notes: customer.notes || "",
        }}
      />
    </div>
  );
}
