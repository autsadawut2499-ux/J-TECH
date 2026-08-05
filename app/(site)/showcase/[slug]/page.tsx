import { redirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

/** เส้นทางเก่า /showcase/* → แกลเลอรี่หมวดนั้น */
const redirects: Record<string, string> = {
  cctv: "/gallery/cctv",
  barrier: "/gallery/gate-barrier",
  "gate-barrier": "/gallery/gate-barrier",
  "access-control": "/gallery/access-control",
};

export default async function ShowcaseDetailPage({ params }: Props) {
  const { slug } = await params;
  redirect(redirects[slug] || "/gallery");
}
