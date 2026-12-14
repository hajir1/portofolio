"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill-new";
import type TableModule from "quill/modules/table";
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
  const [tableDialogOpen, setTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableColumns, setTableColumns] = useState(3);
  const [tableError, setTableError] = useState("");
  const tableSelectionRef = useRef<{ index: number; length: number } | null>(
    null
  );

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

  const openTableDialog = useCallback(() => {
    const range = editorRef.current?.getEditor().getSelection();
    if (!range) return;
    tableSelectionRef.current = range;
    setTableError("");
    setTableDialogOpen(true);
  }, []);

  function insertTable() {
    if (
      !Number.isInteger(tableRows) ||
      !Number.isInteger(tableColumns) ||
      tableRows < 1 ||
      tableRows > 20 ||
      tableColumns < 1 ||
      tableColumns > 20
    ) {
      setTableError("Jumlah baris dan kolom harus antara 1 dan 20.");
      return;
    }

    const editor = editorRef.current?.getEditor();
    const selection = tableSelectionRef.current;
    if (!editor || !selection) {
      setTableError("Posisi kursor tidak ditemukan. Klik editor lalu coba lagi.");
      return;
    }

    const table = editor.getModule("table") as TableModule | undefined;
    if (!table) {
      setTableError("Fitur tabel tidak tersedia pada editor.");
      return;
    }

    editor.setSelection(selection.index, selection.length);
    table.insertTable(tableRows, tableColumns);
    tableSelectionRef.current = null;
    setTableDialogOpen(false);
  }

  const modules = useMemo(
    () => ({
      table: true,
      toolbar: {
        container: [
          [{ font: [] }, { size: [false, "large", "huge"] }],
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ script: "sub" }, { script: "super" }],
          [
            { list: "ordered" },
            { list: "bullet" },
            { indent: "-1" },
            { indent: "+1" },
          ],
          ["blockquote", "code-block"],
          [{ direction: "rtl" }, { align: [] }],
          ["link", "image", "table"],
          ["clean"],
        ],
        handlers: {
          image: () => setImageDialogOpen(true),
          table: openTableDialog,
        },
      },
    }),
    [openTableDialog]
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
          "font",
          "size",
          "bold",
          "italic",
          "underline",
          "strike",
          "color",
          "background",
          "script",
          "list",
          "indent",
          "direction",
          "blockquote",
          "code-block",
          "link",
          "image",
          "align",
          "table",
        ]}
        placeholder="Tulis artikel di sini..."
      />

      {tableDialogOpen && (
        <div className="image-dialog-backdrop" role="presentation">
          <div
            className="image-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-dialog-title"
          >
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2 id="table-dialog-title" className="h-card">
                Tambahkan Tabel
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setTableDialogOpen(false)}
              >
                Tutup
              </button>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="table-rows" className="field-label">
                  Jumlah baris
                </label>
                <input
                  id="table-rows"
                  type="number"
                  className="input"
                  min={1}
                  max={20}
                  required
                  value={tableRows}
                  onChange={(event) => setTableRows(Number(event.target.value))}
                />
              </div>
              <div className="field">
                <label htmlFor="table-columns" className="field-label">
                  Jumlah kolom
                </label>
                <input
                  id="table-columns"
                  type="number"
                  className="input"
                  min={1}
                  max={20}
                  required
                  value={tableColumns}
                  onChange={(event) =>
                    setTableColumns(Number(event.target.value))
                  }
                />
              </div>
            </div>

            {tableError && (
              <div role="alert" className="alert-error">
                {tableError}
              </div>
            )}

            <div className="header-actions">
              <button type="button" className="btn" onClick={insertTable}>
                Sisipkan Tabel
              </button>
            </div>
          </div>
        </div>
      )}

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
