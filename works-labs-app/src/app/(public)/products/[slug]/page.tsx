import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug, status: "PUBLISHED" },
    select: { name: true, description: true },
  });
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description.slice(0, 155),
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  GAME_SCRIPT: "Game Script",
  BOT: "Bot",
  MOD: "Mod",
  DIGITAL_ASSET: "Digital Asset",
};

const TYPE_LABELS: Record<string, string> = {
  DOWNLOAD: "Instant Download",
  LICENSE_KEY: "License Key",
  DOWNLOAD_AND_KEY: "Download + License Key",
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const [product, session] = await Promise.all([
    db.product.findUnique({
      where: { slug, status: "PUBLISHED" },
    }),
    auth(),
  ]);

  if (!product) notFound();

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8 text-sm text-gray-500">
          <Link href="/products" className="hover:text-gray-300 transition-colors">
            Products
          </Link>
          <span className="mx-2">/</span>
          <span className="text-gray-300">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Left: image + description */}
          <div className="lg:col-span-3">
            <div className="aspect-video bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              {product.thumbnail ? (
                <img
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-700">
                  <svg
                    className="w-20 h-20"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Screenshots */}
            {product.screenshots.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {product.screenshots.map((src, i) => (
                  <div
                    key={i}
                    className="aspect-video bg-gray-900 border border-gray-800 rounded-lg overflow-hidden"
                  >
                    <img
                      src={src}
                      alt={`Screenshot ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="mt-8">
              <h2 className="text-white font-semibold text-lg mb-3">Description</h2>
              <div className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
                {product.description}
              </div>
            </div>
          </div>

          {/* Right: purchase card */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {CATEGORY_LABELS[product.category]}
                </span>
                {product.version && (
                  <span className="text-xs text-gray-500">v{product.version}</span>
                )}
              </div>

              <h1 className="text-white font-bold text-xl leading-snug mb-2">
                {product.name}
              </h1>

              <p className="text-xs text-gray-500 mb-6">{TYPE_LABELS[product.type]}</p>

              <div className="text-3xl font-bold text-white mb-6">
                {formatPrice(Number(product.price))}
              </div>

              {session?.user ? (
                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors text-sm">
                  Buy Now
                </button>
              ) : (
                <Link
                  href="/login"
                  className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors text-sm"
                >
                  Sign In to Buy
                </Link>
              )}

              <p className="text-center text-xs text-gray-500 mt-3">
                Instant delivery after payment
              </p>

              {/* Tags */}
              {product.tags.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-800">
                  <p className="text-xs text-gray-500 mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-gray-800 text-gray-400 px-2.5 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
