import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Orders" };

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
  PENDING:   "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  FAILED:    "bg-red-500/10 text-red-400 border-red-500/20",
  REFUNDED:  "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, status: true, totalAmount: true, currency: true,
      createdAt: true, paidAt: true, paymentRef: true,
      user: { select: { name: true, email: true } },
      items: {
        select: { quantity: true, product: { select: { name: true } } },
      },
    },
  });

  const totals = {
    all:       orders.length,
    completed: orders.filter((o) => o.status === "COMPLETED").length,
    pending:   orders.filter((o) => o.status === "PENDING").length,
    revenue:   orders
      .filter((o) => o.status === "COMPLETED")
      .reduce((acc, o) => acc + Number(o.totalAmount), 0),
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Orders</h1>

      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orders",      value: totals.all.toString() },
          { label: "Completed",         value: totals.completed.toString() },
          { label: "Pending",           value: totals.pending.toString() },
          { label: "Total Revenue",     value: formatPrice(totals.revenue) },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <p className="text-gray-500 text-xs mb-1">{s.label}</p>
            <p className="text-white font-bold text-lg">{s.value}</p>
          </div>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">No orders yet.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Order ID</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Customer</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Items</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Status</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Amount</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-400">
                    #{order.id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-5 py-3">
                    <p className="text-white text-xs font-medium">{order.user.name ?? "—"}</p>
                    <p className="text-gray-500 text-xs">{order.user.email}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs hidden sm:table-cell max-w-[180px] truncate">
                    {order.items.map((i) => i.product.name).join(", ")}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[order.status]}`}>
                      {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-white font-semibold">
                    {formatPrice(Number(order.totalAmount), order.currency)}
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
  );
}
