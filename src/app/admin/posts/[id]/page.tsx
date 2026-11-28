import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { PostEditorForm } from "@/components/admin/PostEditorForm";
import { getAdminSession } from "@/lib/auth";
import { getAllCategoriesAdmin, getPostByIdAdmin } from "@/lib/queries";
import { getImageStorageStatus } from "@/lib/image-storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Artikel",
  robots: { index: false, follow: false },
};

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const postId = Number(id);
  if (!Number.isInteger(postId) || postId <= 0) {
    notFound();
  }

  const [post, categories] = await Promise.all([
    getPostByIdAdmin(postId),
    getAllCategoriesAdmin(),
  ]);

  if (!post) {
    notFound();
  }

  const imageUploadEnabled = getImageStorageStatus().enabled;

  return (
    <div className="container-wide">
      <AdminNav />
      <h1 className="h-section">Edit Artikel</h1>
      <PostEditorForm
        categories={categories}
        initialPost={post}
        imageUploadEnabled={imageUploadEnabled}
      />
    </div>
  );
}
