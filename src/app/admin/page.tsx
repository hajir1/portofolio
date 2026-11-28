import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { PostsTable } from "@/components/admin/PostsTable";
import { hasDatabaseUrl } from "@/db";
import { getAdminSession } from "@/lib/auth";
import { getAllPostsAdmin } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  if (!hasDatabaseUrl()) {
    return (
      <div className="container-wide">
        <AdminNav />
        <div className="alert-error">
          <code>DATABASE_URL</code> belum diatur. Tambahkan connection string Neon di{" "}
          <code>.env.local</code> atau Vercel Environment Variables lalu jalankan{" "}
          <code>npm run db:push</code>.
        </div>
      </div>
    );
  }

  const posts = await getAllPostsAdmin();
  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.length - publishedCount;
  const totalViews = posts.reduce((acc, p) => acc + p.views, 0);

  return (
    <div className="container-wide">
      <AdminNav />

      <div className="section-head">
        <div>
          <h1 className="h-section" style={{ marginBottom: "var(--space-1)" }}>
            Dashboard Artikel
          </h1>
          <p className="text-meta" style={{ margin: 0 }}>
            Total {posts.length} artikel · {publishedCount} published · {draftCount} draft ·{" "}
            {totalViews.toLocaleString()} total views
          </p>
        </div>

        <Link href="/admin/posts/new" className="btn">
          + Artikel Baru
        </Link>
      </div>

      <PostsTable initialPosts={posts} />
    </div>
  );
}
