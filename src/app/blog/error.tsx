"use client";

import { useEffect } from "react";

export default function BlogError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Blog error:", error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-4)",
        textAlign: "center",
        padding: "var(--space-8)",
      }}
    >
      <h2 className="h-section">Gagal memuat artikel</h2>
      <p className="text-secondary">
        Terjadi kesalahan saat memuat halaman ini.
      </p>
      <div style={{ display: "flex", gap: "var(--space-3)" }}>
        <button onClick={() => reset()} className="btn-primary">
          Coba Lagi
        </button>
        <a href="/blog" className="btn-secondary">
          Kembali ke Blog
        </a>
      </div>
    </div>
  );
}
