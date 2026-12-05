import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Products" };

const STATUS_STYLES: Record<string, string> = {
  PUBLISHED: "bg-green-500/10 text-green-400 border-green-500/20",
  DRAFT:     "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  ARCHIVED:  "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const CATEGORY_LABELS: Record<string, string> = {
  GAME_SCRIPT:   "Game Script",
  BOT:           "Bot",
  MOD:           "Mod",
  DIGITAL_ASSET: "Digital Asset",
};

export default async function AdminProductsPage() {
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      price: true,
      category: true,
      status: true,
      thumbnail: true,
      createdAt: true,
      _count: { select: { orderItems: true, licenses: true } },
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-gray-400 text-sm mt-0.5">{products.length} total</p>
        </div>
        <Link
          href="/admin/products/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          + New Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">No products yet.</p>
          <Link
            href="/admin/products/new"
            className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Create First Product
          </Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Product</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Status</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Price</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Sales</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {p.thumbnail ? (
                        <img src={p.thumbnail} alt={p.name} className="w-9 h-9 rounded-lg object-cover bg-gray-800 shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-gray-800 shrink-0 flex items-center justify-center text-gray-600 text-xs">📦</div>
                      )}
                      <div>
                        <p className="text-white font-medium text-sm truncate max-w-[160px]">{p.name}</p>
                        <p className="text-gray-500 text-xs font-mono">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs hidden sm:table-cell">
                    {CATEGORY_LABELS[p.category]}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[p.status]}`}>
                      {p.status.charAt(0) + p.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-white font-semibold">
                    {formatPrice(Number(p.price))}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-400 text-xs hidden md:table-cell">
                    {p._count.orderItems} sales
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/products/${p.slug}`}
                        target="_blank"
                        className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        View
                      </Link>
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
