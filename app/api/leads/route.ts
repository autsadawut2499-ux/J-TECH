import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Lead, LEAD_STATUSES } from "@/models/Lead";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const source = searchParams.get("source");

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status && LEAD_STATUSES.includes(status as (typeof LEAD_STATUSES)[number])) {
    filter.status = status;
  }
  if (source?.trim()) {
    filter.source = source.trim();
  }

  const leads = await Lead.find(filter)
    .select(
      "name phone email address message source status notes convertedCustomerId createdAt updatedAt",
    )
    .sort({ createdAt: -1 })
    .limit(300)
    .lean();

  return NextResponse.json(leads);
}
