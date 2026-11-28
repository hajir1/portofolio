"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PostWithCategory } from "@/lib/queries";

export function PostsTable({ initialPosts }: { initialPosts: PostWithCategory[] }) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function handleDelete(post: PostWithCategory) {
    if (!confirm(`Hapus artikel "${post.title}"?`)) return;
    setBusyId(post.id);
    setError("");

    const res = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Gagal menghapus artikel.");
      setBusyId(null);
      return;
    }

    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    setBusyId(null);
    router.refresh();
  }

  return (
    <div className="form-stack">
      {error && (
        <div role="alert" className="alert-error">
          {error}
        </div>
      )}

      {posts.length === 0 ? (
        <div className="card-subtle">
          <p className="text-sm" style={{ margin: 0 }}>
            Belum ada artikel.{" "}
            <Link href="/admin/posts/new">Tulis artikel pertama</Link>.
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Kategori</th>
                <th>Status</th>
                <th>Views</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => {
                const dateVal = post.publishedAt ?? post.createdAt;
                const formatted = new Intl.DateTimeFormat("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }).format(new Date(dateVal));

                return (
                  <tr key={post.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{post.title}</div>
                      <div className="text-meta">
                        /blog/{post.slug} · {post.language.toUpperCase()}
                      </div>
                    </td>
                    <td>{post.category ? post.category.name : "—"}</td>
                    <td>
                      <span
                        className={`badge ${
                          post.status === "published"
                            ? "badge-published"
                            : "badge-draft"
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>
                    <td>{post.views.toLocaleString()}</td>
                    <td>{formatted}</td>
                    <td>
                      <div className="header-actions">
                        <Link
                          href={`/admin/posts/${post.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </Link>
                        {post.status === "published" && (
                          <Link
                            href={`/blog/${post.slug}`}
                            className="btn btn-secondary btn-sm"
                            target="_blank"
                          >
                            Buka
                          </Link>
                        )}
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(post)}
                          disabled={busyId === post.id}
                        >
                          {busyId === post.id ? "..." : "Hapus"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
