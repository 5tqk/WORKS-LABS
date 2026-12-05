import { db } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Users" };

export default async function AdminUsersPage() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, name: true, email: true, role: true,
      emailVerified: true, createdAt: true,
      _count: { select: { orders: true, licenses: true } },
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-0.5">{users.length} registered</p>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">No users yet.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">User</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Role</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Verified</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Orders</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Licenses</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-5 py-3">
                    <p className="text-white text-sm font-medium">{user.name ?? "—"}</p>
                    <p className="text-gray-500 text-xs">{user.email}</p>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                      user.role === "ADMIN"
                        ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                        : "bg-gray-500/10 text-gray-400 border-gray-700"
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    {user.emailVerified ? (
                      <span className="text-green-400 text-xs">✓ Verified</span>
                    ) : (
                      <span className="text-yellow-500 text-xs">Pending</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-400 text-xs hidden md:table-cell">
                    {user._count.orders}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-400 text-xs hidden md:table-cell">
                    {user._count.licenses}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-500 text-xs">
                    {new Date(user.createdAt).toLocaleDateString("en-GB")}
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
