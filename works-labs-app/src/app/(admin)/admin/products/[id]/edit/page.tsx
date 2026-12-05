import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import Link from "next/link";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Admin — Edit Product" };

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const product = await db.product.findUnique({
    where: { id },
    select: {
      id: true, name: true, slug: true, description: true,
      price: true, category: true, type: true, status: true,
      version: true, tags: true, thumbnail: true,
    },
  });

  if (!product) notFound();

  const initial = {
    id:          product.id,
    name:        product.name,
    slug:        product.slug,
    description: product.description,
    price:       Number(product.price).toFixed(2),
    category:    product.category,
    type:        product.type,
    status:      product.status,
    version:     product.version ?? "",
    tags:        product.tags.join(", "),
    thumbnail:   product.thumbnail ?? "",
  };

  return (
    <div>
      <div className="mb-6">
        <Link href="/admin/products" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
          ← Products
        </Link>
        <h1 className="text-2xl font-bold text-white mt-2">Edit Product</h1>
        <p className="text-gray-400 text-sm mt-0.5">{product.name}</p>
      </div>
      <ProductForm mode="edit" initial={initial} />
    </div>
  );
}
