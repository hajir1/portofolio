import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { getAdminSession } from "@/lib/auth";
import { getAllCategoriesAdmin } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Menu & Kategori Blog",
  robots: { index: false, follow: false },
};

export default async function AdminCategoriesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = await getAllCategoriesAdmin();

  return (
    <div className="container-wide">
      <AdminNav />
      <div className="section-head">
        <div>
          <h1 className="h-section" style={{ marginBottom: "var(--space-1)" }}>
            Menu &amp; Kategori Blog Dinamis
          </h1>
          <p className="text-sm" style={{ margin: 0 }}>
            Tambah, ubah, urutkan, atau sembunyikan kategori yang tampil di navigasi blog.
          </p>
        </div>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
