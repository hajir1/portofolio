"use client";

import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Category, Post } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { MarkdownRenderer } from "../MarkdownRenderer";

const RichTextEditor = dynamic(
  () =>
    import("./RichTextEditor").then((module) => module.RichTextEditor),
  {
    ssr: false,
    loading: () => <div className="card text-meta">Memuat editor...</div>,
  }
);

interface PostEditorFormProps {
  categories: Category[];
  initialPost?: Post;
  r2Enabled: boolean;
}

function toDateInputValue(dateVal?: Date | string | null): string {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function PostEditorForm({
  categories,
  initialPost,
  r2Enabled,
}: PostEditorFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialPost);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost));
  const [summary, setSummary] = useState(initialPost?.summary ?? "");
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [coverUrl, setCoverUrl] = useState(initialPost?.coverUrl ?? "");
  const [categoryId, setCategoryId] = useState<string>(
    initialPost?.categoryId ? String(initialPost.categoryId) : ""
  );
  const [tags, setTags] = useState(initialPost?.tags.join(", ") ?? "");
  const [language, setLanguage] = useState<"id" | "en">(
    initialPost?.language ?? "id"
  );
  const [status, setStatus] = useState<"draft" | "published">(
    initialPost?.status ?? "draft"
  );
  const [publishedAt, setPublishedAt] = useState(
    toDateInputValue(initialPost?.publishedAt ?? initialPost?.createdAt)
  );

  const [previewMode, setPreviewMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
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
        setError("Gagal mengunggah file ke Cloudflare R2. Periksa CORS bucket R2.");
        setUploading(false);
        return;
      }

      setCoverUrl(presignData.publicFileUrl);
    } catch {
      setError("Terjadi kesalahan saat mengunggah ke R2.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title,
      slug,
      summary,
      content,
      coverUrl: coverUrl.trim() || null,
      categoryId: categoryId ? Number(categoryId) : null,
      tags,
      language,
      status,
      publishedAt,
    };

    const url = isEditing
      ? `/api/admin/posts/${initialPost!.id}`
      : "/api/admin/posts";
    const method = isEditing ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan artikel.");
        setSaving(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form-stack">
      {error && (
        <div role="alert" className="alert-error">
          {error}
        </div>
      )}

      <div className="form-grid-2">
        <div className="field">
          <label htmlFor="title" className="field-label">
            Judul Artikel
          </label>
          <input
            id="title"
            type="text"
            required
            className="input"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Contoh: Arsitektur Cache di Next.js App Router"
          />
        </div>

        <div className="field">
          <label htmlFor="slug" className="field-label">
            Slug URL
          </label>
          <input
            id="slug"
            type="text"
            required
            className="input"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="arsitektur-cache-nextjs"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="summary" className="field-label">
          Ringkasan (Excerpt &amp; SEO Description)
        </label>
        <textarea
          id="summary"
          required
          className="textarea"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Ringkasan singkat 1-2 kalimat untuk kartu daftar blog dan meta description."
        />
      </div>

      <div className="form-grid-2">
        <div className="field">
          <label htmlFor="categoryId" className="field-label">
            Kategori
          </label>
          <select
            id="categoryId"
            className="select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Tanpa kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} {!cat.isVisible ? "(Disembunyikan)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="tags" className="field-label">
            Tag (pisahkan dengan koma)
          </label>
          <input
            id="tags"
            type="text"
            className="input"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="nextjs, drizzle, postgres"
          />
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field">
          <label htmlFor="language" className="field-label">
            Bahasa Artikel
          </label>
          <select
            id="language"
            className="select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as "id" | "en")}
          >
            <option value="id">Indonesia (ID)</option>
            <option value="en">English (EN)</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="status" className="field-label">
            Status &amp; Tanggal
          </label>
          <div className="form-grid-2">
            <select
              id="status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
            <input
              id="publishedAt"
              type="date"
              className="input"
              aria-label="Tanggal publikasi"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="field">
        <label htmlFor="coverUrl" className="field-label">
          URL Gambar Cover (Opsional)
        </label>
        <div className="header-actions" style={{ alignItems: "stretch" }}>
          <input
            id="coverUrl"
            type="text"
            className="input"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="https://cdn.domainkamu.com/covers/artikel.webp atau /img/epkl.webp"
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
        <span className="field-hint">
          {r2Enabled
            ? "Cloudflare R2 aktif: bisa paste URL langsung atau upload WebP/PNG/JPG ke R2."
            : "Paste URL dari Cloudflare R2 / CDN eksternal atau path lokal (/img/...)."}
        </span>
      </div>

      <div className="field">
        <div className="section-head" style={{ marginBottom: 0 }}>
          <label htmlFor="content" className="field-label">
            Konten Artikel
          </label>
          <div className="header-actions">
            <button
              type="button"
              className={`btn btn-sm ${!previewMode ? "" : "btn-secondary"}`}
              onClick={() => setPreviewMode(false)}
            >
              Tulis
            </button>
            <button
              type="button"
              className={`btn btn-sm ${previewMode ? "" : "btn-secondary"}`}
              onClick={() => setPreviewMode(true)}
            >
              Pratinjau
            </button>
          </div>
        </div>

        {!previewMode ? (
          <div id="content">
            <RichTextEditor
              value={content}
              onChange={setContent}
              r2Enabled={r2Enabled}
            />
          </div>
        ) : (
          <div className="card">
            {content.trim() ? (
              <MarkdownRenderer content={content} />
            ) : (
              <p className="text-meta">Belum ada konten untuk dipratinjau.</p>
            )}
          </div>
        )}
      </div>

      <div className="header-actions">
        <button type="submit" className="btn" disabled={saving}>
          {saving
            ? "Menyimpan..."
            : isEditing
              ? "Simpan Perubahan"
              : "Buat Artikel"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => router.push("/admin")}
        >
          Batal
        </button>
      </div>
    </form>
  );
}
