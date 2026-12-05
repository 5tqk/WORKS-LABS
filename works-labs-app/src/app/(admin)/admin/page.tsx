import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Overview" };

export default async function AdminPage() {
  const [
    totalRevenue,
    ordersCompleted,
    totalUsers,
    totalProducts,
    recentOrders,
  ] = await Promise.all([
    db.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { totalAmount: true },
    }),
    db.order.count({ where: { status: "COMPLETED" } }),
    db.user.count(),
    db.product.count({ where: { status: "PUBLISHED" } }),
    db.order.findMany({
      where: { status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        totalAmount: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        items: {
          select: {
            product: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  const revenue = Number(totalRevenue._sum.totalAmount ?? 0);

  const stats = [
    { label: "Total Revenue",      value: formatPrice(revenue), color: "text-green-400" },
    { label: "Completed Orders",   value: ordersCompleted.toString(), color: "text-white" },
    { label: "Registered Users",   value: totalUsers.toString(), color: "text-white" },
    { label: "Published Products", value: totalProducts.toString(), color: "text-white" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Admin Overview</h1>
      <p className="text-gray-400 text-sm mb-8">Platform statistics at a glance.</p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {[
          { href: "/admin/products/new", label: "+ New Product",  style: "bg-indigo-600 hover:bg-indigo-700 text-white" },
          { href: "/admin/orders",       label: "View Orders",    style: "bg-gray-800 hover:bg-gray-700 text-white" },
          { href: "/admin/users",        label: "View Users",     style: "bg-gray-800 hover:bg-gray-700 text-white" },
          { href: "/admin/licenses",     label: "View Licenses",  style: "bg-gray-800 hover:bg-gray-700 text-white" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`text-center text-sm font-semibold py-2.5 rounded-lg transition-colors ${l.style}`}
          >
            {l.label}
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs text-indigo-400 hover:text-indigo-300">
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 text-center">
            <p className="text-gray-500 text-sm">No orders yet.</p>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Order</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Customer</th>
                  <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Product</th>
                  <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Amount</th>
                  <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-gray-400">
                      #{order.id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3 text-gray-300 text-xs">
                      {order.user.name ?? order.user.email}
                    </td>
                    <td className="px-5 py-3 text-gray-400 text-xs hidden sm:table-cell truncate max-w-[180px]">
                      {order.items.map((i) => i.product.name).join(", ")}
                    </td>
                    <td className="px-5 py-3 text-right text-indigo-400 font-semibold">
                      {formatPrice(Number(order.totalAmount))}
                    </td>
                    <td className="px-5 py-3 text-right text-gray-500 text-xs hidden md:table-cell">
                      {new Date(order.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
