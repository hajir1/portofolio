import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { hasDatabaseUrl } from "@/db";
import { getAdminSession } from "@/lib/auth";
import { getAllProjectsAdmin } from "@/lib/queries";
import { getR2Config } from "@/lib/r2";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola & Audit Proyek",
  robots: { index: false, follow: false },
};

export default async function AdminProjectsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  if (!hasDatabaseUrl()) {
    return (
      <div className="container-wide">
        <AdminNav />
        <div className="alert-error">
          <code>DATABASE_URL</code> belum diatur.
        </div>
      </div>
    );
  }

  const projects = await getAllProjectsAdmin();
  const visibleCount = projects.filter((p) => p.isVisible).length;
  const featuredCount = projects.filter((p) => p.isFeatured && p.isVisible).length;
  const r2Enabled = Boolean(getR2Config());

  return (
    <div className="container-wide">
      <AdminNav />
      <div className="section-head">
        <div>
          <h1 className="h-section" style={{ marginBottom: "var(--space-1)" }}>
            Audit &amp; Kelola Proyek
          </h1>
          <p className="text-meta" style={{ margin: 0 }}>
            Total {projects.length} proyek · {visibleCount} tampil di publik ·{" "}
            {featuredCount} di beranda
          </p>
        </div>

        <Link href="/works" className="btn btn-secondary btn-sm" target="_blank">
          Lihat Halaman Works ↗
        </Link>
      </div>

      <ProjectsManager initialProjects={projects} r2Enabled={r2Enabled} />
    </div>
  );
}
