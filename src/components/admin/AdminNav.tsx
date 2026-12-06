"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-bar">
      <div className="header-nav">
        <Link
          href="/admin"
          className={`nav-link ${pathname === "/admin" ? "active" : ""}`}
        >
          Artikel
        </Link>
        <Link
          href="/admin/projects"
          className={`nav-link ${pathname === "/admin/projects" ? "active" : ""}`}
        >
          Proyek
        </Link>
        <Link
          href="/admin/certificates"
          className={`nav-link ${pathname === "/admin/certificates" ? "active" : ""}`}
        >
          Sertifikat
        </Link>
        <Link
          href="/admin/categories"
          className={`nav-link ${pathname === "/admin/categories" ? "active" : ""}`}
        >
          Menu &amp; Kategori
        </Link>
        <Link
          href="/admin/posts/new"
          className={`nav-link ${pathname === "/admin/posts/new" ? "active" : ""}`}
        >
          + Tulis Artikel
        </Link>
      </div>

      <div className="header-actions">
        <Link href="/blog" className="btn btn-secondary btn-sm">
          Lihat Blog ↗
        </Link>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </div>
  );
}
