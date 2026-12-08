"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category, Certificate } from "@/db/schema";
import { uploadAdminImage } from "@/lib/admin-image-upload";

interface CertificatesManagerProps {
  initialCertificates: Certificate[];
  categories: Category[];
  imageUploadEnabled: boolean;
}

export function CertificatesManager({
  initialCertificates,
  categories,
  imageUploadEnabled,
}: CertificatesManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialCertificates);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [image, setImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refreshList() {
    const response = await fetch("/api/admin/certificates", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Gagal memuat daftar sertifikat.");
    }
    setItems(data.certificates);
    router.refresh();
  }

  function startEdit(certificate: Certificate) {
    setEditingId(certificate.id);
    setTitle(certificate.title);
    setTitleEn(certificate.titleEn ?? "");
    setDescription(certificate.description);
    setDescriptionEn(certificate.descriptionEn ?? "");
    setImage(certificate.image);
    setCategoryId(certificate.categoryId ? String(certificate.categoryId) : "");
    setIsVisible(certificate.isVisible);
    setError("");
    window.scrollTo({ top: 0 });
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setTitleEn("");
    setDescription("");
    setDescriptionEn("");
    setImage("");
    setCategoryId("");
    setIsVisible(true);
    setError("");
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      setImage(await uploadAdminImage(file, "covers"));
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Terjadi kesalahan saat mengunggah gambar."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        editingId === null
          ? "/api/admin/certificates"
          : `/api/admin/certificates/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            titleEn: titleEn.trim() || null,
            description,
            descriptionEn: descriptionEn.trim() || null,
            image,
            categoryId: categoryId ? Number(categoryId) : null,
            isVisible,
            sortOrder:
              editingId === null
                ? items.length + 1
                : items.find((item) => item.id === editingId)?.sortOrder ?? 0,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal menyimpan sertifikat.");
      }
      resetForm();
      await refreshList();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Gagal menyimpan sertifikat."
      );
    } finally {
      setBusy(false);
    }
  }

  async function toggleVisibility(certificate: Certificate) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/certificates/${certificate.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !certificate.isVisible }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal mengubah status sertifikat.");
      }
      await refreshList();
    } catch (toggleError) {
      setError(
        toggleError instanceof Error
          ? toggleError.message
          : "Gagal mengubah status sertifikat."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(certificate: Certificate) {
    if (!confirm(`Hapus sertifikat "${certificate.title}"?`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/certificates/${certificate.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Gagal menghapus sertifikat.");
      }
      await refreshList();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Gagal menghapus sertifikat."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-stack">
      <div className="card">
        <h2 className="h-card" style={{ marginBottom: "var(--space-4)" }}>
          {editingId === null ? "Tambah Sertifikat" : "Edit Sertifikat"}
        </h2>
        <form onSubmit={handleSave} className="form-stack">
          {error && (
            <div role="alert" className="alert-error">
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="certificate-title" className="field-label">
              Nama sertifikat
            </label>
            <input
              id="certificate-title"
              type="text"
              required
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: Sertifikat Kompetensi Web Developer"
            />
          </div>

          <div className="field">
            <label htmlFor="certificate-title-en" className="field-label">
              Nama sertifikat (English, opsional)
            </label>
            <input
              id="certificate-title-en"
              type="text"
              className="input"
              value={titleEn}
              onChange={(event) => setTitleEn(event.target.value)}
              placeholder="Example: Web Developer Competency Certificate"
            />
          </div>

          <div className="field">
            <label htmlFor="certificate-description" className="field-label">
              Deskripsi (Indonesia)
            </label>
            <textarea
              id="certificate-description"
              required
              className="textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Penyelenggara, kompetensi, atau keterangan sertifikat."
            />
          </div>

          <div className="field">
            <label htmlFor="certificate-description-en" className="field-label">
              Deskripsi (English, opsional)
            </label>
            <textarea
              id="certificate-description-en"
              className="textarea"
              value={descriptionEn}
              onChange={(event) => setDescriptionEn(event.target.value)}
              placeholder="Issuer, competencies, or certificate details."
            />
          </div>

          <div className="field">
            <label htmlFor="certificate-category" className="field-label">
              Kategori
            </label>
            <select
              id="certificate-category"
              className="select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">Tanpa kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.nameEn ? ` / ${category.nameEn}` : ""}
                  {!category.isVisible ? " (Disembunyikan)" : ""}
                </option>
              ))}
            </select>
            <span className="field-hint">
              Kelola daftar kategori di{" "}
              <Link href="/admin/categories">halaman kategori</Link>.
            </span>
          </div>

          <div className="field">
            <label htmlFor="certificate-image" className="field-label">
              Gambar sertifikat
            </label>
            <input
              id="certificate-image"
              type="file"
              className="input"
              accept="image/webp,image/jpeg,image/png,image/avif"
              disabled={uploading || !imageUploadEnabled}
              onChange={handleFileUpload}
            />
            {!imageUploadEnabled && (
              <span className="field-hint">
                Konfigurasikan penyimpanan gambar untuk mengaktifkan upload.
              </span>
            )}
            {uploading && <span className="field-hint">Mengunggah gambar...</span>}
            {image && (
              <span className="field-hint">
                Gambar tersimpan: {image.split("/").pop()}
              </span>
            )}
            <span className="field-hint">
              JPG, PNG, AVIF, atau WebP (maks. 5 MB); otomatis dikonversi ke WebP.
            </span>
          </div>

          <label className="header-actions" style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(event) => setIsVisible(event.target.checked)}
            />
            <span className="text-sm">Tampilkan di halaman publik</span>
          </label>

          <div className="header-actions">
            <button type="submit" className="btn" disabled={busy || uploading}>
              {editingId === null ? "Tambah Sertifikat" : "Simpan Perubahan"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sertifikat</th>
              <th>Kategori</th>
              <th>Tampilan Publik</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-meta">
                  Belum ada sertifikat. Tambahkan sertifikat pertama melalui formulir di atas.
                </td>
              </tr>
            ) : (
              items.map((certificate) => (
                <tr key={certificate.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{certificate.title}</div>
                    <div className="text-meta">{certificate.description}</div>
                  </td>
                  <td>
                    {categories.find(
                      (category) => category.id === certificate.categoryId
                    )?.name ?? "—"}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`badge ${
                        certificate.isVisible ? "badge-published" : "badge-draft"
                      }`}
                      style={{ cursor: "pointer" }}
                      disabled={busy}
                      onClick={() => toggleVisibility(certificate)}
                    >
                      {certificate.isVisible ? "Tampil" : "Tersembunyi"}
                    </button>
                  </td>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy}
                        onClick={() => startEdit(certificate)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => handleDelete(certificate)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
