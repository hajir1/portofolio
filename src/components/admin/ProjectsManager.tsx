"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Project } from "@/db/schema";

interface ProjectsManagerProps {
  initialProjects: Project[];
  r2Enabled: boolean;
}

const DEFAULT_CATEGORIES = ["Institution", "Education", "SaaS", "Web app", "Community"];

export function ProjectsManager({
  initialProjects,
  r2Enabled,
}: ProjectsManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialProjects);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [category, setCategory] = useState("Web app");
  const [stack, setStack] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [url, setUrl] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Visit website");
  const [displayDomain, setDisplayDomain] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [isFeatured, setIsFeatured] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refreshList() {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = await res.json();
      setItems(data.projects);
    }
    router.refresh();
  }

  function startEdit(p: Project) {
    setEditingId(p.id);
    setTitle(p.title);
    setTitleEn(p.titleEn ?? "");
    setCategory(p.category);
    setStack(p.stack);
    setSummary(p.summary);
    setSummaryEn(p.summaryEn ?? "");
    setUrl(p.url);
    setCtaLabel(p.ctaLabel);
    setDisplayDomain(p.displayDomain ?? "");
    setCoverUrl(p.coverUrl ?? "");
    setIsVisible(p.isVisible);
    setIsFeatured(p.isFeatured);
    setError("");
    window.scrollTo({ top: 0 });
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setTitleEn("");
    setCategory("Web app");
    setStack("");
    setSummary("");
    setSummaryEn("");
    setUrl("");
    setCtaLabel("Visit website");
    setDisplayDomain("");
    setCoverUrl("");
    setIsVisible(true);
    setIsFeatured(true);
    setError("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");

    try {
      const presignRes = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType: file.type }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        setError(presignData.error || "Gagal menyiapkan upload R2.");
        setUploading(false);
        return;
      }

      const putRes = await fetch(presignData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        setError("Gagal mengunggah gambar ke Cloudflare R2.");
        setUploading(false);
        return;
      }

      setCoverUrl(presignData.publicFileUrl);
    } catch {
      setError("Terjadi kesalahan saat upload ke R2.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const payload = {
      title,
      titleEn: titleEn.trim() || null,
      category,
      stack,
      summary,
      summaryEn: summaryEn.trim() || null,
      url,
      ctaLabel: ctaLabel.trim() || "Visit website",
      displayDomain: displayDomain.trim() || null,
      coverUrl: coverUrl.trim() || null,
      sortOrder:
        editingId !== null
          ? items.find((p) => p.id === editingId)?.sortOrder ?? 0
          : items.length + 1,
      isVisible,
      isFeatured,
    };

    const endpoint =
      editingId !== null
        ? `/api/admin/projects/${editingId}`
        : "/api/admin/projects";
    const method = editingId !== null ? "PATCH" : "POST";

    const res = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan proyek.");
      setBusy(false);
      return;
    }

    resetForm();
    await refreshList();
    setBusy(false);
  }

  async function toggleField(
    project: Project,
    field: "isVisible" | "isFeatured"
  ) {
    setBusy(true);
    await fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !project[field] }),
    });
    await refreshList();
    setBusy(false);
  }

  async function moveOrder(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    const current = items[index];
    const neighbor = items[targetIndex];
    setBusy(true);

    await Promise.all([
      fetch(`/api/admin/projects/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: targetIndex + 1 }),
      }),
      fetch(`/api/admin/projects/${neighbor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: index + 1 }),
      }),
    ]);

    await refreshList();
    setBusy(false);
  }

  async function handleDelete(project: Project) {
    if (!confirm(`Hapus proyek "${project.title}"?`)) return;
    setBusy(true);
    await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
    await refreshList();
    setBusy(false);
  }

  return (
    <div className="form-stack">
      <div className="card">
        <h2 className="h-card" style={{ marginBottom: "var(--space-4)" }}>
          {editingId !== null ? "Edit Proyek" : "Tambah Proyek Baru"}
        </h2>

        <form onSubmit={handleSave} className="form-stack">
          {error && (
            <div role="alert" className="alert-error">
              {error}
            </div>
          )}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="proj-title" className="field-label">
                Judul Proyek (ID)
              </label>
              <input
                id="proj-title"
                type="text"
                required
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E-PKL: Pendataan Siswa PKL"
              />
            </div>

            <div className="field">
              <label htmlFor="proj-title-en" className="field-label">
                Judul Proyek (EN - Opsional)
              </label>
              <input
                id="proj-title-en"
                type="text"
                className="input"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="E-PKL: work-experience programme student data"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="proj-category" className="field-label">
                Kategori
              </label>
              <input
                id="proj-category"
                list="project-category-options"
                type="text"
                required
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Institution / Education / SaaS / Web app"
              />
              <datalist id="project-category-options">
                {DEFAULT_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="field">
              <label htmlFor="proj-stack" className="field-label">
                Tech Stack
              </label>
              <input
                id="proj-stack"
                type="text"
                required
                className="input"
                value={stack}
                onChange={(e) => setStack(e.target.value)}
                placeholder="Laravel · MySQL · React · Tailwind"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="proj-summary" className="field-label">
                Ringkasan (ID)
              </label>
              <textarea
                id="proj-summary"
                required
                className="textarea"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Deskripsi singkat proyek dalam Bahasa Indonesia."
              />
            </div>

            <div className="field">
              <label htmlFor="proj-summary-en" className="field-label">
                Ringkasan (EN - Opsional)
              </label>
              <textarea
                id="proj-summary-en"
                className="textarea"
                value={summaryEn}
                onChange={(e) => setSummaryEn(e.target.value)}
                placeholder="Short project description in English."
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="proj-url" className="field-label">
                URL Proyek / Dokumen
              </label>
              <input
                id="proj-url"
                type="url"
                required
                className="input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://um.ac.id/"
              />
            </div>

            <div className="field">
              <label htmlFor="proj-domain" className="field-label">
                Label Domain &amp; Teks Tombol
              </label>
              <div className="form-grid-2">
                <input
                  id="proj-domain"
                  type="text"
                  className="input"
                  value={displayDomain}
                  onChange={(e) => setDisplayDomain(e.target.value)}
                  placeholder="um.ac.id"
                />
                <input
                  id="proj-cta"
                  type="text"
                  className="input"
                  aria-label="Teks tombol CTA"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  placeholder="Visit website"
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="proj-cover" className="field-label">
              URL Gambar Cover / Screenshot (Opsional)
            </label>
            <div className="header-actions" style={{ alignItems: "stretch" }}>
              <input
                id="proj-cover"
                type="text"
                className="input"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="/img/epkl.webp atau URL Cloudflare R2"
              />
              {r2Enabled && (
                <label className="btn btn-secondary" style={{ whiteSpace: "nowrap" }}>
                  {uploading ? "Mengunggah..." : "Upload ke R2"}
                  <input
                    type="file"
                    accept="image/webp,image/jpeg,image/png,image/avif"
                    hidden
                    disabled={uploading}
                    onChange={handleFileUpload}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="header-actions" style={{ gap: "var(--space-6)" }}>
            <label className="header-actions" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(e) => setIsVisible(e.target.checked)}
              />
              <span className="text-sm">Tampilkan di publik</span>
            </label>
            <label className="header-actions" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span className="text-sm">Tampilkan di Beranda (Featured)</span>
            </label>
          </div>

          <div className="header-actions">
            <button type="submit" className="btn" disabled={busy}>
              {editingId !== null ? "Simpan Perubahan" : "Tambah Proyek"}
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
              <th>Urutan</th>
              <th>Proyek</th>
              <th>Kategori &amp; Stack</th>
              <th>Audit Tampilan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-meta">
                  Belum ada proyek. Tambahkan proyek atau jalankan{" "}
                  <code>npm run db:seed</code>.
                </td>
              </tr>
            ) : (
              items.map((proj, idx) => (
                <tr key={proj.id}>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy || idx === 0}
                        onClick={() => moveOrder(idx, -1)}
                        aria-label={`Naikkan urutan ${proj.title}`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy || idx === items.length - 1}
                        onClick={() => moveOrder(idx, 1)}
                        aria-label={`Turunkan urutan ${proj.title}`}
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {String(idx + 1).padStart(2, "0")} · {proj.title}
                    </div>
                    <div className="text-meta">
                      {proj.displayDomain || proj.url}
                      {proj.coverUrl ? " · Ada cover" : ""}
                    </div>
                  </td>
                  <td>
                    <span className="badge">{proj.category}</span>
                    <div className="text-meta" style={{ marginTop: "var(--space-1)" }}>
                      {proj.stack}
                    </div>
                  </td>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className={`badge ${
                          proj.isVisible ? "badge-published" : "badge-draft"
                        }`}
                        style={{ cursor: "pointer" }}
                        disabled={busy}
                        onClick={() => toggleField(proj, "isVisible")}
                      >
                        {proj.isVisible ? "Tampil" : "Tersembunyi"}
                      </button>
                      <button
                        type="button"
                        className={`badge ${
                          proj.isFeatured ? "badge-published" : ""
                        }`}
                        style={{ cursor: "pointer" }}
                        disabled={busy}
                        onClick={() => toggleField(proj, "isFeatured")}
                      >
                        {proj.isFeatured ? "Beranda" : "Arsip /works"}
                      </button>
                    </div>
                  </td>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(proj)}
                      >
                        Edit
                      </button>
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        Cek ↗
                      </a>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => handleDelete(proj)}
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
