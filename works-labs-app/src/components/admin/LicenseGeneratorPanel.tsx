"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type Product = { id: string; name: string };

export default function LicenseGeneratorPanel({ products }: { products: Product[] }) {
  const router = useRouter();

  const [productId,    setProductId]    = useState(products[0]?.id ?? "");
  const [maxDownloads, setMaxDownloads] = useState(1);
  const [note,         setNote]         = useState("");
  const [loading,      setLoading]      = useState(false);
  const [generated,    setGenerated]    = useState<string | null>(null);
  const [error,        setError]        = useState("");
  const [copied,       setCopied]       = useState(false);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGenerated(null);
    setLoading(true);

    try {
      const res  = await fetch("/api/admin/licenses", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          productId,
          maxDownloads,
          note: note.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.error ?? "Generation failed.");
      } else {
        setGenerated(data.data.key);
        setNote("");
        router.refresh();
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copyKey() {
    if (!generated) return;
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-gray-900 border border-indigo-500/20 rounded-xl p-6">
      <h2 className="text-white font-semibold mb-1">Generate License Key</h2>
      <p className="text-gray-400 text-xs mb-5">
        Issue a license key manually — give it to a client via Discord, DM, etc.
        HWID will be locked on first activation.
      </p>

      <form onSubmit={handleGenerate} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Product select */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Product *</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              required
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
              {products.length === 0 && (
                <option disabled>No published products</option>
              )}
            </select>
          </div>

          {/* Max downloads */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">Max Downloads</label>
            <select
              value={maxDownloads}
              onChange={(e) => setMaxDownloads(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            >
              {[1, 2, 3, 5, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-1.5">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={200}
            placeholder="e.g. Issued to @username on Discord"
            className="w-full bg-gray-800 border border-gray-700 text-white placeholder-gray-600 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          />
        </div>

        {error && (
          <p className="text-red-400 text-xs">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || products.length === 0}
          className={cn(
            "bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors",
            (loading || products.length === 0) && "opacity-60 cursor-not-allowed"
          )}
        >
          {loading ? "Generating..." : "Generate Key"}
        </button>
      </form>

      {/* Result */}
      {generated && (
        <div className="mt-5 p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
          <p className="text-green-400 text-xs font-medium mb-2">✓ License key generated</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 text-indigo-300 font-mono text-sm tracking-widest bg-gray-900 px-4 py-2.5 rounded-lg border border-gray-700">
              {generated}
            </code>
            <button
              onClick={copyKey}
              className="shrink-0 bg-gray-700 hover:bg-gray-600 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
          <p className="text-gray-500 text-xs mt-2">
            Share this key with your client. HWID will be locked when they first activate it.
          </p>
        </div>
      )}
    </div>
  );
}
