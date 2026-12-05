import { db } from "@/lib/db";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — Licenses" };

const STATUS_STYLES: Record<string, string> = {
  ACTIVE:  "bg-green-500/10 text-green-400 border-green-500/20",
  EXPIRED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  REVOKED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default async function AdminLicensesPage() {
  const licenses = await db.license.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, key: true, status: true,
      downloadCount: true, maxDownloads: true,
      createdAt: true, expiresAt: true,
      user:    { select: { name: true, email: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Licenses</h1>
          <p className="text-gray-400 text-sm mt-0.5">{licenses.length} total</p>
        </div>
      </div>

      {licenses.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500">No licenses yet.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">License Key</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Customer</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3 hidden md:table-cell">Product</th>
                <th className="text-left text-xs text-gray-500 font-medium px-5 py-3">Status</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3 hidden sm:table-cell">Downloads</th>
                <th className="text-right text-xs text-gray-500 font-medium px-5 py-3">Issued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {licenses.map((lic) => (
                <tr key={lic.id} className="hover:bg-gray-800/40 transition-colors">
                  <td className="px-5 py-3">
                    <code className="text-xs text-indigo-300 font-mono tracking-wider">
                      {lic.key}
                    </code>
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <p className="text-white text-xs">{lic.user.name ?? "—"}</p>
                    <p className="text-gray-500 text-xs">{lic.user.email}</p>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs hidden md:table-cell truncate max-w-[160px]">
                    {lic.product.name}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[lic.status]}`}>
                      {lic.status.charAt(0) + lic.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right text-gray-400 text-xs hidden sm:table-cell">
                    {lic.downloadCount} / {lic.maxDownloads}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-500 text-xs">
                    {new Date(lic.createdAt).toLocaleDateString("en-GB")}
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
