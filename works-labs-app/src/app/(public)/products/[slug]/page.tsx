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
    where:  { slug, status: "PUBLISHED" },
    select: { name: true, description: true },
  });
  if (!product) return { title: "Not Found" };
  return { title: product.name, description: product.description.slice(0, 155) };
}

const CATEGORY_LABELS: Record<string, string> = {
  GAME_SCRIPT: "Game Script", BOT: "Bot", MOD: "Mod", DIGITAL_ASSET: "Digital Asset",
};
const CATEGORY_COLORS: Record<string, string> = {
  GAME_SCRIPT:   "bg-blue-500/10 text-blue-400 border-blue-500/20",
  BOT:           "bg-purple-500/10 text-purple-400 border-purple-500/20",
  MOD:           "bg-green-500/10 text-green-400 border-green-500/20",
  DIGITAL_ASSET: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};
const TYPE_LABELS: Record<string, string> = {
  DOWNLOAD:        "Instant Download",
  LICENSE_KEY:     "License Key",
  DOWNLOAD_AND_KEY:"Download + License Key",
};

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const [product, session] = await Promise.all([
    db.product.findUnique({ where: { slug, status: "PUBLISHED" } }),
    auth(),
  ]);

  if (!product) notFound();

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-gray-600 mb-8">
          <Link href="/products" className="hover:text-gray-400 transition-colors">Products</Link>
          <span>/</span>
          <span className="text-gray-400">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* ── LEFT: Media + Description ── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Main image */}
            <div className="aspect-video bg-bg-card border border-border rounded-2xl overflow-hidden">
              {product.thumbnail ? (
                <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-700 text-6xl">📦</div>
              )}
            </div>

            {/* Screenshots */}
            {product.screenshots.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {product.screenshots.map((src, i) => (
                  <div key={i} className="aspect-video bg-bg-card border border-border rounded-xl overflow-hidden">
                    <img src={src} alt={`Screenshot ${i + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="bg-bg-card border border-border rounded-2xl p-6">
              <h2 className="text-white font-bold mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-indigo-500 rounded-full inline-block" />
                Description
              </h2>
              <div className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap">
                {product.description}
              </div>
            </div>
          </div>

          {/* ── RIGHT: Purchase Card ── */}
          <div className="lg:col-span-2">
            <div className="bg-bg-card border border-border rounded-2xl p-6 sticky top-24 space-y-5">

              {/* Category + version */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${CATEGORY_COLORS[product.category]}`}>
                  {CATEGORY_LABELS[product.category]}
                </span>
                {product.version && (
                  <span className="text-xs text-gray-500 bg-bg-secondary px-2 py-1 rounded-full">
                    v{product.version}
                  </span>
                )}
              </div>

              {/* Name */}
              <h1 className="text-white font-black text-xl leading-snug">{product.name}</h1>

              {/* Delivery type */}
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {TYPE_LABELS[product.type]}
              </div>

              {/* Price */}
              <div className="py-4 border-y border-border">
                <p className="text-xs text-gray-500 mb-1">Price</p>
                <p className="text-3xl font-black text-white">
                  {formatPrice(Number(product.price))}
                </p>
              </div>

              {/* CTA */}
              {session?.user ? (
                <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all glow-sm hover:glow-md text-sm">
                  Buy Now
                </button>
              ) : (
                <Link
                  href="/login"
                  className="block w-full text-center bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all glow-sm hover:glow-md text-sm"
                >
                  Sign In to Buy
                </Link>
              )}

              <p className="text-center text-xs text-gray-600">
                ⚡ Instant delivery after payment
              </p>

              {/* Features */}
              <div className="space-y-2.5 pt-2">
                {[
                  "HWID-locked license",
                  "Instant download access",
                  "Lifetime updates",
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-gray-500">
                    <svg className="w-3.5 h-3.5 text-indigo-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </div>
                ))}
              </div>

              {/* Tags */}
              {product.tags.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-gray-600 mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-xs bg-bg-secondary text-gray-500 px-2.5 py-1 rounded-full border border-border">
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
