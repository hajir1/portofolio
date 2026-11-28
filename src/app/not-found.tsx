import Link from "next/link";

export default function NotFound() {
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
      <span
        style={{
          fontSize: "var(--text-3xl)",
          fontWeight: 700,
          color: "var(--color-text-secondary)",
        }}
      >
        404
      </span>
      <h1 className="h-section">Halaman tidak ditemukan</h1>
      <p className="text-secondary">
        Halaman yang kamu cari tidak ada atau sudah dipindahkan.
      </p>
      <Link href="/" className="btn-primary">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
