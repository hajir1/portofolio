"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="id" data-theme="light">
      <body>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            textAlign: "center",
            padding: "32px",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h1 style={{ fontSize: "24px", fontWeight: 700 }}>
            Terjadi kesalahan
          </h1>
          <p style={{ color: "#555", maxWidth: "400px" }}>
            Maaf, ada sesuatu yang salah. Coba muat ulang halaman atau kembali ke
            beranda.
          </p>
          <div style={{ display: "flex", gap: "12px" }}>
            <button
              onClick={() => reset()}
              style={{
                padding: "8px 20px",
                background: "#1A1A1A",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Coba Lagi
            </button>
            <a
              href="/"
              style={{
                padding: "8px 20px",
                background: "transparent",
                color: "#1A1A1A",
                border: "1px solid #1A1A1A",
                borderRadius: "6px",
                textDecoration: "none",
              }}
            >
              Beranda
            </a>
          </div>
          {error.digest && (
            <p style={{ fontSize: "12px", color: "#aaa" }}>
              Error ID: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
