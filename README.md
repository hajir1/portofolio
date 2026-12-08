# Portofolio & Blog — Usam Muhazir

Portofolio berbasis blog minimalis dengan **Next.js App Router**, **Drizzle ORM**, dan **Neon PostgreSQL**, dirancang efisien untuk **Vercel Hobby**.

## Ringkasan Fitur

- **Design Tokens Terpusat** (`src/styles/tokens.css`): warna lembut off-white (`#FAFAF9`) / soft black (`#1A1A1A`), Light Mode default + Dark Mode opsional, skala font ketat (`12, 14, 16, 22, 28, 48px`), radius (`4, 8, 12px`), tanpa shadow, pemisah border `1px`.
- **Dukungan Bahasa (ID / EN)**: toggle bahasa instan di header tanpa memutus ISR cache.
- **Single Admin Auth**: login aman via `ADMIN_USERNAME` + `ADMIN_PASSWORD` + `AUTH_SECRET` (`httpOnly` signed cookie), proteksi Edge Middleware di `/admin` & `/api/admin`.
- **Dashboard Admin (`/admin`)**:
  - CRUD artikel Markdown dengan pratinjau langsung, slug, ringkasan, cover URL (upload gambar ke Vercel Blob secara default, atau Cloudflare R2), kategori, tag, bahasa, status (`draft`/`published`), dan tanggal.
  - Manajemen Menu & Kategori Blog Dinamis (`/admin/categories`): tambah, edit, urutkan (`↑`/`↓`), dan sembunyikan/tampilkan kategori pada navigasi tanpa edit kode.
  - Manajemen sertifikat (`/admin/certificates`): tambah, edit, hapus, atur visibilitas, isi nama/deskripsi Indonesia dan English, serta pilih kategori dari tabel kategori pada halaman publik `/certificates`.
- **Upload gambar admin**: gambar JPG, PNG, AVIF, dan WebP otomatis dikonversi ke WebP sebelum disimpan ke Vercel Blob atau Cloudflare R2.
- **View Counter Efisien**: filter bot, deduplikasi harian (`post_view_logs` + `sessionStorage`) tanpa invalidasi ISR cache.

## Setup Lokal

1. Salin `.env.example` menjadi `.env.local` dan isi variabel lingkungan.
2. Buat Blob store di Vercel, lalu tambahkan `BLOB_READ_WRITE_TOKEN` ke `.env.local` dan environment variables deployment. `IMAGE_STORAGE_PROVIDER` default ke `blob`; untuk migrasi ke R2, ubah nilainya menjadi `r2` dan isi variabel `R2_*`.
3. Push skema ke Neon & isi data awal:
   ```bash
   npm run db:push
   npm run db:seed
   ```
   Jalankan `npm run db:push` lagi setelah menarik perubahan skema database terbaru.
4. Jalankan development server:
   ```bash
   npm run dev
   ```
