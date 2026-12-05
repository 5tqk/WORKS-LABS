import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Licenses" };

const CATEGORY_LABELS: Record<string, string> = {
  GAME_SCRIPT: "Game Script",
  BOT: "Bot",
  MOD: "Mod",
  DIGITAL_ASSET: "Digital Asset",
};

const STATUS_STYLES: Record<string, string> = {
  ACTIVE:  "bg-green-500/10 text-green-400 border-green-500/20",
  EXPIRED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  REVOKED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default async function LicensesPage() {
  const session = await auth();
  const userId = session!.user.id;

  const licenses = await db.license.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      key: true,
      status: true,
      downloadCount: true,
      maxDownloads: true,
      expiresAt: true,
      createdAt: true,
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          thumbnail: true,
          category: true,
          type: true,
          version: true,
        },
      },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">My Licenses</h1>
      <p className="text-gray-400 text-sm mb-8">Your license keys and download access.</p>

      {licenses.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">No licenses yet.</p>
          <Link
            href="/products"
            className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {licenses.map((license) => (
            <div key={license.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Thumbnail */}
                {license.product.thumbnail ? (
                  <img
                    src={license.product.thumbnail}
                    alt={license.product.name}
                    className="w-16 h-16 rounded-lg object-cover bg-gray-800 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gray-800 shrink-0 flex items-center justify-center text-gray-600 text-xl">
                    📦
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <Link
                      href={`/products/${license.product.slug}`}
                      className="text-white font-semibold hover:text-indigo-400 transition-colors"
                    >
                      {license.product.name}
                    </Link>
                    <span className="text-xs text-gray-500">
                      {CATEGORY_LABELS[license.product.category]}
                    </span>
                    {license.product.version && (
                      <span className="text-xs text-gray-600">v{license.product.version}</span>
                    )}
                  </div>

                  {/* License key */}
                  {(license.product.type === "LICENSE_KEY" ||
                    license.product.type === "DOWNLOAD_AND_KEY") && (
                    <div className="flex items-center gap-2 mt-2 mb-3">
                      <code className="text-xs bg-gray-800 border border-gray-700 text-indigo-300 px-3 py-1.5 rounded-lg font-mono tracking-wider">
                        {license.key}
                      </code>
                      <CopyButton value={license.key} />
                    </div>
                  )}

                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[license.status]}`}
                    >
                      {license.status.charAt(0) + license.status.slice(1).toLowerCase()}
                    </span>

                    {(license.product.type === "DOWNLOAD" ||
                      license.product.type === "DOWNLOAD_AND_KEY") && (
                      <span className="text-xs text-gray-500">
                        Downloads: {license.downloadCount} / {license.maxDownloads}
                      </span>
                    )}

                    {license.expiresAt && (
                      <span className="text-xs text-gray-500">
                        Expires: {new Date(license.expiresAt).toLocaleDateString("en-GB")}
                      </span>
                    )}

                    <span className="text-xs text-gray-600">
                      Purchased: {new Date(license.createdAt).toLocaleDateString("en-GB")}
                    </span>
                  </div>
                </div>

                {/* Download button */}
                {(license.product.type === "DOWNLOAD" ||
                  license.product.type === "DOWNLOAD_AND_KEY") &&
                  license.status === "ACTIVE" &&
                  license.downloadCount < license.maxDownloads && (
                    <DownloadButton licenseId={license.id} />
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Client sub-components ─────────────────────────────────────────────────

function CopyButton({ value }: { value: string }) {
  // Rendered server-side as a noop span — client interactivity added via
  // the data attribute pattern so we avoid a full client boundary for one button
  return (
    <button
      data-copy={value}
      className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-2 py-1 rounded bg-gray-800 hover:bg-gray-700"
      onClick={undefined}
      suppressHydrationWarning
    >
      Copy
    </button>
  );
}

function DownloadButton({ licenseId }: { licenseId: string }) {
  return (
    <a
      href={`/api/downloads/${licenseId}`}
      className="shrink-0 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
    >
      ↓ Download
    </a>
  );
}
