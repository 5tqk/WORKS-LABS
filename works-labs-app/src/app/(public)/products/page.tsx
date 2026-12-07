import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products",
  description: "Browse our premium digital products — game scripts, bots, mods and more.",
};

const CATEGORY_LABELS: Record<string, string> = {
  GAME_SCRIPT: "Game Script",
  BOT:         "Bot",
  MOD:         "Mod",
  DIGITAL_ASSET: "Digital Asset",
};

const CATEGORY_COLORS: Record<string, string> = {
  GAME_SCRIPT:   "bg-blue-500/10 text-blue-400 border-blue-500/20",
  BOT:           "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MOD:           "bg-green-500/10 text-green-400 border-green-500/20",
  DIGITAL_ASSET: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export default async function ProductsPage() {
  const products = await db.product.findMany({
    where:   { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, slug: true, name: true,
      description: true, price: true,
      category: true, thumbnail: true, tags: true,
    },
  });

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Header */}
        <div className="mb-12">
          <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-2">Catalogue</p>
          <h1 className="text-4xl font-black text-white">Products</h1>
          <p className="text-gray-500 mt-2 text-sm">
            {products.length} product{products.length !== 1 ? "s" : ""} available
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-32">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-gray-400 font-medium">No products yet.</p>
            <p className="text-gray-600 text-sm mt-1">Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group bg-bg-card border border-border rounded-2xl overflow-hidden card-glow transition-all"
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-bg-secondary overflow-hidden relative">
                  {product.thumbnail ? (
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-gray-700 text-5xl">📦</div>
                    </div>
                  )}
                  {/* Category badge */}
                  <div className="absolute top-3 left-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border backdrop-blur-sm ${CATEGORY_COLORS[product.category]}`}>
                      {CATEGORY_LABELS[product.category]}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <h2 className="text-white font-bold text-sm leading-snug mb-2 group-hover:text-indigo-300 transition-colors">
                    {product.name}
                  </h2>
                  <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed mb-4">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 font-black text-lg">
                      {formatPrice(Number(product.price))}
                    </span>
                    <span className="text-xs text-gray-600 group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                      View Details
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
