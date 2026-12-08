import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { hasDatabaseUrl } from "@/db";
import { getAdminSession } from "@/lib/auth";
import { getImageStorageStatus } from "@/lib/image-storage";
import { getAllCategoriesAdmin, getAllCertificatesAdmin } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kelola Sertifikat",
  robots: { index: false, follow: false },
};

function isMissingTableError(error: unknown): boolean {
  const seen = new Set<unknown>();
  let current = error;

  while (typeof current === "object" && current !== null && !seen.has(current)) {
    seen.add(current);
    if (
      "code" in current &&
      (current.code === "42P01" || current.code === "42703")
    ) {
      return true;
    }
    if (!("cause" in current)) return false;
    current = current.cause;
  }

  return false;
}

export default async function AdminCertificatesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  if (!hasDatabaseUrl()) {
    return (
      <div className="container-wide">
        <AdminNav />
        <div className="alert-error">
          <code>DATABASE_URL</code> belum diatur. Tambahkan connection string Neon
          lalu jalankan <code>npm run db:push</code>.
        </div>
      </div>
    );
  }

  let certificates;
  try {
    certificates = await getAllCertificatesAdmin();
  } catch (error) {
    if (!isMissingTableError(error)) throw error;

    return (
      <div className="container-wide">
        <AdminNav />
        <div className="alert-error">
          Skema sertifikat di database belum diperbarui. Jalankan{" "}
          <code>npm run db:push</code> dengan <code>DATABASE_URL</code> yang sama
          dengan database di Vercel, lalu muat ulang halaman.
        </div>
      </div>
    );
  }

  const categories = await getAllCategoriesAdmin();
  const imageUploadEnabled = getImageStorageStatus().enabled;
  const visibleCount = certificates.filter((certificate) => certificate.isVisible).length;

  return (
    <div className="container-wide">
      <AdminNav />
      <div className="section-head">
        <div>
          <h1 className="h-section" style={{ marginBottom: "var(--space-1)" }}>
            Kelola Sertifikat
          </h1>
          <p className="text-meta" style={{ margin: 0 }}>
            Total {certificates.length} sertifikat · {visibleCount} tampil di publik
          </p>
        </div>
      </div>

      <CertificatesManager
        initialCertificates={certificates}
        categories={categories}
        imageUploadEnabled={imageUploadEnabled}
      />
    </div>
  );
}
