import ProductForm from "@/components/admin/ProductForm";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin — New Product" };

export default function NewProductPage() {
  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
          ← Products
        </Link>
        <h1 className="text-2xl font-bold text-white mt-2">New Product</h1>
      </div>
      <ProductForm mode="create" />
    </div>
  );
}
