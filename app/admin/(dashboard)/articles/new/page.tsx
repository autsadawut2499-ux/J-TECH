import { ArticleEditor } from "@/components/admin/ArticleEditor";

export default function NewArticlePage() {
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">เขียนบทความใหม่</h1>
      <ArticleEditor />
    </div>
  );
}
