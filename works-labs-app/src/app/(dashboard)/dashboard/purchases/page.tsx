import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Purchases" };

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
  PENDING:   "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  FAILED:    "bg-red-500/10 text-red-400 border-red-500/20",
  REFUNDED:  "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default async function PurchasesPage() {
  const session = await auth();
  const userId = session!.user.id;

  const orders = await db.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      totalAmount: true,
      currency: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          price: true,
          quantity: true,
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              thumbnail: true,
              category: true,
            },
          },
        },
      },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">My Purchases</h1>
      <p className="text-gray-400 text-sm mb-8">All your orders and their status.</p>

      {orders.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">You haven&apos;t made any purchases yet.</p>
          <Link
            href="/products"
            className="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              {/* Order header */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 font-mono">
                    #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_STYLES[order.status] ?? STATUS_STYLES.PENDING}`}
                  >
                    {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                  </span>
                  <span className="text-white font-bold">
                    {formatPrice(Number(order.totalAmount), order.currency)}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="divide-y divide-gray-800">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-3">
                    {item.product.thumbnail ? (
                      <img
                        src={item.product.thumbnail}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-lg object-cover bg-gray-800 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-800 shrink-0 flex items-center justify-center text-gray-600">
                        📦
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.product.slug}`}
                        className="text-white text-sm font-medium hover:text-indigo-400 transition-colors truncate block"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-gray-500 text-xs mt-0.5">
                        Qty: {item.quantity} · {formatPrice(Number(item.price))}
                      </p>
                    </div>
                    {order.status === "COMPLETED" && (
                      <Link
                        href="/dashboard/licenses"
                        className="text-xs text-indigo-400 hover:text-indigo-300 shrink-0"
                      >
                        View License →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
