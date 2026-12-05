import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [ordersCount, licensesCount, recentOrders] = await Promise.all([
    db.order.count({ where: { userId, status: "COMPLETED" } }),
    db.license.count({ where: { userId, status: "ACTIVE" } }),
    db.order.findMany({
      where: { userId, status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        totalAmount: true,
        createdAt: true,
        items: {
          select: {
            product: { select: { name: true, slug: true, thumbnail: true } },
          },
        },
      },
    }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">
        Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}
      </h1>
      <p className="text-gray-400 text-sm mb-8">Here&apos;s what&apos;s in your account.</p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Total Purchases</p>
          <p className="text-3xl font-bold text-white">{ordersCount}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Active Licenses</p>
          <p className="text-3xl font-bold text-white">{licensesCount}</p>
        </div>
      </div>

      {/* Recent purchases */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Recent Purchases</h2>
          <Link href="/dashboard/purchases" className="text-xs text-indigo-400 hover:text-indigo-300">
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 text-center">
            <p className="text-gray-500 text-sm">No purchases yet.</p>
            <Link
              href="/products"
              className="inline-block mt-4 text-sm text-indigo-400 hover:text-indigo-300"
            >
              Browse Products →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {order.items[0]?.product.thumbnail ? (
                    <img
                      src={order.items[0].product.thumbnail}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover shrink-0 bg-gray-800"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-800 shrink-0 flex items-center justify-center text-gray-600 text-xs">
                      📦
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {order.items.map((i) => i.product.name).join(", ")}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {new Date(order.createdAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>
                </div>
                <span className="text-indigo-400 font-semibold text-sm shrink-0">
                  {formatPrice(Number(order.totalAmount))}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
