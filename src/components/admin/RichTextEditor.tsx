"use client";

import { useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { uploadAdminImage } from "@/lib/admin-image-upload";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  imageUploadEnabled: boolean;
}

export function RichTextEditor({
  value,
  onChange,
  imageUploadEnabled,
}: RichTextEditorProps) {
  const editorRef = useRef<ReactQuill>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");

  function insertImage(url: string) {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    const range = editor.getSelection(true);
    editor.insertEmbed(range.index, "image", url);
    editor.setSelection(range.index + 1);
  }

  async function uploadImage(file: File) {
    setUploadingImage(true);
    setImageError("");

    try {
      insertImage(await uploadAdminImage(file, "content"));
      setImageDialogOpen(false);
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengunggah gambar."
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function addImageUrl() {
    const url = imageUrl.trim();
    if (!/^https?:\/\//i.test(url) && !/^\/[^/]/.test(url)) {
      setImageError("Masukkan URL http(s) atau path lokal yang diawali /.");
      return;
    }
    insertImage(url);
    setImageUrl("");
    setImageError("");
    setImageDialogOpen(false);
  }

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["blockquote", "code-block"],
          ["link", "image"],
          [{ align: [] }],
          ["clean"],
        ],
        handlers: {
          image: () => setImageDialogOpen(true),
        },
      },
    }),
    []
  );

  return (
    <div className="article-reading-width">
      <ReactQuill
        ref={editorRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={[
          "header",
          "bold",
          "italic",
          "underline",
          "strike",
          "list",
          "blockquote",
          "code-block",
          "link",
          "image",
          "align",
        ]}
        placeholder="Tulis artikel di sini..."
      />

      {imageDialogOpen && (
        <div className="image-dialog-backdrop" role="presentation">
          <div
            className="image-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="image-dialog-title"
          >
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2 id="image-dialog-title" className="h-card">
                Tambahkan Gambar
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setImageDialogOpen(false)}
              >
                Tutup
              </button>
            </div>

            {imageUploadEnabled && (
              <div className="field">
                <label className="field-label">Unggah dari perangkat</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  className="input"
                  disabled={uploadingImage}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadImage(file);
                  }}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="content-image-url" className="field-label">
                Atau gunakan URL gambar
              </label>
              <input
                id="content-image-url"
                type="text"
                className="input"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://domain.com/gambar.webp atau /img/gambar.webp"
              />
            </div>

            {imageError && (
              <div role="alert" className="alert-error">
                {imageError}
              </div>
            )}

            <div className="header-actions">
              <button type="button" className="btn" onClick={addImageUrl}>
                Tambahkan URL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
