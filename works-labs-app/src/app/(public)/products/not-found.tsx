import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-gray-700 mb-4">404</p>
        <h1 className="text-white text-xl font-semibold mb-2">Product not found</h1>
        <p className="text-gray-400 text-sm mb-6">
          This product doesn&apos;t exist or has been removed.
        </p>
        <Link href="/products" className="text-indigo-400 hover:text-indigo-300 text-sm">
          ← Back to Products
        </Link>
      </div>
    </div>
  );
}
