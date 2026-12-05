"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn, generateSlug } from "@/lib/utils";

type FormMode = "create" | "edit";

type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  category: string;
  type: string;
  status: string;
  version: string;
  tags: string;
  thumbnail: string;
  fileKey?: string;
  fileName?: string;
  fileSize?: number;
};

const CATEGORIES = [
  { value: "GAME_SCRIPT",   label: "Game Script" },
  { value: "BOT",           label: "Bot" },
  { value: "MOD",           label: "Mod" },
  { value: "DIGITAL_ASSET", label: "Digital Asset" },
];

const TYPES = [
  { value: "DOWNLOAD",         label: "Instant Download" },
  { value: "LICENSE_KEY",      label: "License Key" },
  { value: "DOWNLOAD_AND_KEY", label: "Download + License Key" },
];

const STATUSES = [
  { value: "DRAFT",     label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED",  label: "Archived" },
];

const EMPTY: ProductFormData = {
  name: "", slug: "", description: "", price: "",
  category: "GAME_SCRIPT", type: "DOWNLOAD_AND_KEY",
  status: "DRAFT", version: "", tags: "", thumbnail: "",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ProductForm({
  mode,
  initial,
}: {
  mode: FormMode;
  initial?: Partial<ProductFormData>;
}) {
  const router = useRouter();
  const [form, setForm]       = useState<ProductFormData>({ ...EMPTY, ...initial });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  // Upload states
  const [thumbFile, setThumbFile]           = useState<File | null>(null);
  const [thumbPreview, setThumbPreview]     = useState<string>(initial?.thumbnail ?? "");
  const [thumbUploading, setThumbUploading] = useState(false);

  const [productFile, setProductFile]           = useState<File | null>(null);
  const [productUploading, setProductUploading] = useState(false);
  const [uploadedFile, setUploadedFile]         = useState<{ name: string; size: number } | null>(
    initial?.fileName ? { name: initial.fileName, size: initial.fileSize ?? 0 } : null
  );

  function set(field: keyof ProductFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleNameChange(value: string) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: mode === "create" ? generateSlug(value) : prev.slug,
    }));
  }

  function handleThumbSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbFile(file);
    setThumbPreview(URL.createObjectURL(file));
  }

  function handleProductFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductFile(file);
  }

  async function uploadThumbnail(productId: string, slug: string): Promise<string | null> {
    if (!thumbFile) return null;
    setThumbUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", thumbFile);
      fd.append("type", "thumbnail");
      fd.append("productSlug", slug);
      if (productId) fd.append("productId", productId);

      const res  = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      return data.url as string;
    } finally {
      setThumbUploading(false);
    }
  }

  async function uploadProductFile(productId: string, slug: string) {
    if (!productFile) return;
    setProductUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", productFile);
      fd.append("type", "product");
      fd.append("productId", productId);
      fd.append("productSlug", slug);

      const res  = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setUploadedFile({ name: data.fileName, size: data.fileSize });
      setProductFile(null);
    } finally {
      setProductUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const price = parseFloat(form.price);
    if (isNaN(price) || price <= 0) {
      setError("Price must be a positive number.");
      setLoading(false);
      return;
    }

    const payload = {
      name:        form.name.trim(),
      slug:        form.slug.trim(),
      description: form.description.trim(),
      price:       price.toFixed(2),
      category:    form.category,
      type:        form.type,
      status:      form.status,
      version:     form.version.trim() || null,
      tags:        form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      thumbnail:   thumbPreview || form.thumbnail.trim() || null,
    };

    try {
      const url    = mode === "create" ? "/api/admin/products" : `/api/admin/products/${form.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res  = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.error ?? "Failed to save product.");
        return;
      }

      const productId   = data.data.id  ?? form.id!;
      const productSlug = data.data.slug ?? form.slug;

      // Upload files after product is saved
      if (thumbFile && !thumbPreview.startsWith("blob:")) {
        // already a URL, skip
      } else if (thumbFile) {
        await uploadThumbnail(productId, productSlug);
      }

      if (productFile) {
        await uploadProductFile(productId, productSlug);
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!form.id) return;
    if (!confirm("Archive this product? It will no longer be visible to customers.")) return;
    setLoading(true);
    try {
      const res  = await fetch(`/api/admin/products/${form.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(data.error ?? "Failed to archive product.");
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const needsFile = form.type === "DOWNLOAD" || form.type === "DOWNLOAD_AND_KEY";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">

      {/* Basic Info */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold mb-1">Basic Info</h2>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Product Name *</label>
          <input
            type="text" required value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="FiveM Police Script"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Slug *</label>
          <input
            type="text" required value={form.slug}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="fivem-police-script"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
          <p className="text-xs text-gray-600 mt-1">/products/{form.slug || "..."}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Description *</label>
          <textarea
            required value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={5} placeholder="Describe the product..."
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition resize-none"
          />
        </div>
      </div>

      {/* Pricing & Type */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold mb-1">Pricing & Type</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Price (MAD) *</label>
            <input
              type="number" required min="0.01" step="0.01" value={form.price}
              onChange={(e) => set("price", e.target.value)}
              placeholder="49.00"
              className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Version</label>
            <input
              type="text" value={form.version}
              onChange={(e) => set("version", e.target.value)}
              placeholder="1.0.0"
              className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Category *</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition">
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Delivery Type *</label>
            <select value={form.type} onChange={(e) => set("type", e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition">
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Thumbnail */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        <h2 className="text-white font-semibold mb-1">Thumbnail</h2>
        <div className="flex items-start gap-4">
          <div className="w-24 h-24 rounded-lg bg-gray-800 border border-gray-700 overflow-hidden shrink-0 flex items-center justify-center text-gray-600">
            {thumbPreview ? (
              <img src={thumbPreview} alt="thumbnail" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl">🖼</span>
            )}
          </div>
          <div className="flex-1">
            <label className="block">
              <span className="sr-only">Upload thumbnail</span>
              <input
                type="file" accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleThumbSelect}
                className="block w-full text-sm text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
              />
            </label>
            <p className="text-xs text-gray-600 mt-1.5">PNG, JPG, WebP — max 5 MB</p>
            {thumbUploading && <p className="text-xs text-indigo-400 mt-1">Uploading...</p>}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Or paste image URL</label>
          <input
            type="url" value={thumbFile ? "" : form.thumbnail}
            onChange={(e) => { set("thumbnail", e.target.value); setThumbPreview(e.target.value); setThumbFile(null); }}
            placeholder="https://..."
            disabled={!!thumbFile}
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition disabled:opacity-40"
          />
        </div>
      </div>

      {/* Product File */}
      {needsFile && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <h2 className="text-white font-semibold mb-1">Product File</h2>

          {uploadedFile ? (
            <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div>
                <p className="text-green-400 text-sm font-medium">✓ {uploadedFile.name}</p>
                <p className="text-gray-500 text-xs mt-0.5">{formatBytes(uploadedFile.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => { setUploadedFile(null); setProductFile(null); }}
                className="text-xs text-gray-500 hover:text-red-400 transition-colors"
              >
                Replace
              </button>
            </div>
          ) : (
            <div>
              <label className="block">
                <input
                  type="file"
                  accept=".zip,.rar,.7z,.tar,.gz,.js,.lua,.py,.sql,.exe,.msi"
                  onChange={handleProductFileSelect}
                  className="block w-full text-sm text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-700 file:text-white hover:file:bg-gray-600 cursor-pointer"
                />
              </label>
              <p className="text-xs text-gray-600 mt-1.5">ZIP, RAR, scripts — max 100 MB. Uploaded after saving.</p>
              {productFile && (
                <p className="text-xs text-indigo-400 mt-1">
                  Ready to upload: {productFile.name} ({formatBytes(productFile.size)})
                </p>
              )}
              {productUploading && (
                <p className="text-xs text-indigo-400 mt-1 animate-pulse">Uploading file...</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tags */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold mb-4">Tags</h2>
        <input
          type="text" value={form.tags}
          onChange={(e) => set("tags", e.target.value)}
          placeholder="fivem, police, roleplay"
          className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
        />
        <p className="text-xs text-gray-600 mt-1">Comma-separated.</p>
      </div>

      {/* Visibility */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold mb-4">Visibility</h2>
        <div className="flex gap-3">
          {STATUSES.map((s) => (
            <label key={s.value} className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border cursor-pointer text-sm transition-colors",
              form.status === s.value
                ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                : "border-gray-700 text-gray-400 hover:border-gray-600"
            )}>
              <input type="radio" name="status" value={s.value}
                checked={form.status === s.value}
                onChange={() => set("status", s.value)}
                className="hidden"
              />
              {s.label}
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-3">
          <button type="submit" disabled={loading || thumbUploading || productUploading}
            className={cn(
              "bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm",
              (loading || thumbUploading || productUploading) && "opacity-60 cursor-not-allowed"
            )}>
            {loading ? "Saving..." : mode === "create" ? "Create Product" : "Save Changes"}
          </button>
          <button type="button" onClick={() => router.back()}
            className="text-gray-400 hover:text-white px-4 py-2.5 rounded-lg text-sm transition-colors">
            Cancel
          </button>
        </div>
        {mode === "edit" && form.id && (
          <button type="button" onClick={handleDelete} disabled={loading}
            className="text-red-400 hover:text-red-300 text-sm transition-colors">
            Archive product
          </button>
        )}
      </div>
    </form>
  );
}
