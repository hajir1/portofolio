"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category } from "@/db/schema";
import { slugify } from "@/lib/slug";

export function CategoriesManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialCategories);
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshList() {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const data = await res.json();
      setItems(data.categories);
    }
    router.refresh();
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setNameEn(cat.nameEn ?? "");
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setNameEn("");
    setSlug("");
    setDescription("");
    setError("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const payload = {
      name,
      nameEn: nameEn.trim() || null,
      slug: slugify(slug || name),
      description: description.trim() || null,
      sortOrder:
        editingId !== null
          ? items.find((c) => c.id === editingId)?.sortOrder ?? 0
          : items.length + 1,
    };

    const url =
      editingId !== null
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
    const method = editingId !== null ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan kategori.");
      setBusy(false);
      return;
    }

    resetForm();
    await refreshList();
    setBusy(false);
  }

  async function toggleVisibility(cat: Category) {
    setBusy(true);
    await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: !cat.isVisible }),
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

    // Tukar sortOrder antara dua item yang bersebelahan
    const currentOrder = index + 1;
    const neighborOrder = targetIndex + 1;

    await Promise.all([
      fetch(`/api/admin/categories/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: neighborOrder }),
      }),
      fetch(`/api/admin/categories/${neighbor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sortOrder: currentOrder }),
      }),
    ]);

    await refreshList();
    setBusy(false);
  }

  async function handleDelete(cat: Category) {
    if (!confirm(`Hapus kategori "${cat.name}"? Artikel di dalamnya tidak ikut terhapus.`)) {
      return;
    }
    setBusy(true);
    await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
    await refreshList();
    setBusy(false);
  }

  return (
    <div className="form-stack">
      <div className="card">
        <h2 className="h-card" style={{ marginBottom: "var(--space-4)" }}>
          {editingId !== null ? "Edit Menu / Kategori" : "Tambah Menu / Kategori Baru"}
        </h2>

        <form onSubmit={handleSave} className="form-stack">
          {error && (
            <div role="alert" className="alert-error">
              {error}
            </div>
          )}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="cat-name" className="field-label">
                Nama Menu (ID)
              </label>
              <input
                id="cat-name"
                type="text"
                required
                className="input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (editingId === null) setSlug(slugify(e.target.value));
                }}
                placeholder="Catatan Kuliah"
              />
            </div>

            <div className="field">
              <label htmlFor="cat-name-en" className="field-label">
                Nama Menu (EN - Opsional)
              </label>
              <input
                id="cat-name-en"
                type="text"
                className="input"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Study Notes"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="cat-slug" className="field-label">
                Slug URL
              </label>
              <input
                id="cat-slug"
                type="text"
                required
                className="input"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="catatan-kuliah"
              />
            </div>

            <div className="field">
              <label htmlFor="cat-desc" className="field-label">
                Deskripsi Singkat (SEO)
              </label>
              <input
                id="cat-desc"
                type="text"
                className="input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan materi dan eksperimen mahasiswa."
              />
            </div>
          </div>

          <div className="header-actions">
            <button type="submit" className="btn" disabled={busy}>
              {editingId !== null ? "Simpan Kategori" : "Tambah Kategori"}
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
              <th>Nama (ID / EN)</th>
              <th>Slug</th>
              <th>Status Menu</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-meta">
                  Belum ada kategori. Tambahkan kategori pertama di atas.
                </td>
              </tr>
            ) : (
              items.map((cat, idx) => (
                <tr key={cat.id}>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy || idx === 0}
                        onClick={() => moveOrder(idx, -1)}
                        aria-label={`Naikkan urutan ${cat.name}`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={busy || idx === items.length - 1}
                        onClick={() => moveOrder(idx, 1)}
                        aria-label={`Turunkan urutan ${cat.name}`}
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{cat.name}</div>
                    {cat.nameEn && <div className="text-meta">EN: {cat.nameEn}</div>}
                  </td>
                  <td>
                    <code>/blog/category/{cat.slug}</code>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`badge ${
                        cat.isVisible ? "badge-published" : "badge-draft"
                      }`}
                      style={{ cursor: "pointer" }}
                      disabled={busy}
                      onClick={() => toggleVisibility(cat)}
                    >
                      {cat.isVisible ? "Tampil di Menu" : "Disembunyikan"}
                    </button>
                  </td>
                  <td>
                    <div className="header-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(cat)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => handleDelete(cat)}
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
