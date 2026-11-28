import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { PostEditorForm } from "@/components/admin/PostEditorForm";
import { getAdminSession } from "@/lib/auth";
import { getAllCategoriesAdmin } from "@/lib/queries";
import { getImageStorageStatus } from "@/lib/image-storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tulis Artikel Baru",
  robots: { index: false, follow: false },
};

export default async function NewPostPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = await getAllCategoriesAdmin();
  const imageUploadEnabled = getImageStorageStatus().enabled;

  return (
    <div className="container-wide">
      <AdminNav />
      <h1 className="h-section">Tulis Artikel Baru</h1>
      <PostEditorForm
        categories={categories}
        imageUploadEnabled={imageUploadEnabled}
      />
    </div>
  );
}
