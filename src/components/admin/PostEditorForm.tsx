"use client";

import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { Category, Post } from "@/db/schema";
import { uploadAdminImage } from "@/lib/admin-image-upload";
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
  imageUploadEnabled: boolean;
}

function toDateInputValue(dateVal?: Date | string | null): string {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function PostEditorForm({
  categories,
  initialPost,
  imageUploadEnabled,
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
  const [seoEnabled, setSeoEnabled] = useState(
    initialPost?.seoEnabled ?? false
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
      setCoverUrl(await uploadAdminImage(file, "covers"));
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengunggah gambar."
      );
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
      seoEnabled,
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

      <div className="field">
        <label className="seo-option">
          <input
            type="checkbox"
            checked={seoEnabled}
            onChange={(e) => setSeoEnabled(e.target.checked)}
          />
          <span>
            <span className="field-label">Optimasi SEO</span>
            <span className="field-hint">
              Jika aktif, artikel dapat diindeks dan diikuti mesin pencari serta
              dimasukkan ke sitemap. Jika nonaktif, artikel diberi noindex.
            </span>
          </span>
        </label>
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
        <label htmlFor="coverImage" className="field-label">
          Gambar Cover (Opsional)
        </label>
        <input
          id="coverImage"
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
        {coverUrl && (
          <span className="field-hint">
            Gambar tersimpan: {coverUrl.split("/").pop()}
          </span>
        )}
        <span className="field-hint">
          Pilih WebP, JPG, PNG, atau AVIF (maksimal 5 MB). File tersimpan di folder /img dan nama filenya di database.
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
              imageUploadEnabled={imageUploadEnabled}
            />
          </div>
        ) : (
          <div className="card">
            <div className="article-reading-width">
              {content.trim() ? (
                <MarkdownRenderer content={content} />
              ) : (
                <p className="text-meta">Belum ada konten untuk dipratinjau.</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="header-actions">
        <button
          type="submit"
          className="btn"
          disabled={saving || uploading}
        >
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
