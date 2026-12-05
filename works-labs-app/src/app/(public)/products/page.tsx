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
  BOT: "Bot",
  MOD: "Mod",
  DIGITAL_ASSET: "Digital Asset",
};

const CATEGORY_COLORS: Record<string, string> = {
  GAME_SCRIPT: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  BOT: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MOD: "bg-green-500/10 text-green-400 border-green-500/20",
  DIGITAL_ASSET: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
};

export default async function ProductsPage() {
  const products = await db.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      price: true,
      category: true,
      thumbnail: true,
      tags: true,
    },
  });

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white">Products</h1>
          <p className="text-gray-400 mt-2">Premium digital products with instant delivery.</p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-gray-500 text-lg">No products available yet.</p>
            <p className="text-gray-600 text-sm mt-2">Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-indigo-500/50 transition-all duration-200"
              >
                <div className="aspect-video bg-gray-800 overflow-hidden">
                  {product.thumbnail ? (
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <svg
                        className="w-12 h-12"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                        />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h2 className="text-white font-semibold text-sm leading-snug group-hover:text-indigo-400 transition-colors">
                      {product.name}
                    </h2>
                    <span
                      className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full border ${CATEGORY_COLORS[product.category]}`}
                    >
                      {CATEGORY_LABELS[product.category]}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-4">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-indigo-400 font-bold text-lg">
                      {formatPrice(Number(product.price))}
                    </span>
                    <span className="text-xs text-gray-500 group-hover:text-indigo-400 transition-colors">
                      View Details →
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
