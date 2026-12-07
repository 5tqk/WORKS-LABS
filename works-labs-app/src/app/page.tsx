import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

export default async function HomePage() {
  // Latest 6 published products for the preview grid
  const products = await db.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: {
      id: true, slug: true, name: true,
      price: true, category: true, thumbnail: true,
    },
  });

  const CATEGORY_LABELS: Record<string, string> = {
    GAME_SCRIPT: "Game Script", BOT: "Bot", MOD: "Mod", DIGITAL_ASSET: "Asset",
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse-slow" />
            Premium Digital Products
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6">
            <span className="text-gradient">WORKS</span>
            <br />
            <span className="text-white">LABS</span>
          </h1>

          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            High-quality scripts, bots &amp; digital tools for your projects.
            <br className="hidden sm:block" />
            Instant delivery. Lifetime updates.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all glow-sm hover:glow-md text-sm"
            >
              Browse Products
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 bg-bg-card hover:bg-bg-elevated text-white font-semibold px-8 py-3.5 rounded-xl border border-border hover:border-indigo-500/40 transition-all text-sm"
            >
              Create Account
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-16 flex flex-wrap justify-center gap-10">
            {[
              { value: "100%", label: "Instant Delivery" },
              { value: "HWID", label: "License Protection" },
              { value: "24/7", label: "Support" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-black text-white">{s.value}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────── */}
      <section className="py-20 border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "⚡",
                title: "Instant Delivery",
                desc: "Get your license key and download link immediately after payment.",
              },
              {
                icon: "🔒",
                title: "HWID Protection",
                desc: "Every license is locked to your device. Your purchase stays yours.",
              },
              {
                icon: "🛠",
                title: "Lifetime Updates",
                desc: "One purchase, all future updates included. Always stay up to date.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-bg-card border border-border rounded-2xl p-6 card-glow transition-all"
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCTS PREVIEW ───────────────────────────────────── */}
      {products.length > 0 && (
        <section className="py-20 border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-2">Catalogue</p>
                <h2 className="text-3xl font-black text-white">Latest Products</h2>
              </div>
              <Link href="/products" className="text-sm text-gray-400 hover:text-white transition-colors">
                View all →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="group bg-bg-card border border-border rounded-2xl overflow-hidden card-glow transition-all"
                >
                  <div className="aspect-video bg-bg-secondary overflow-hidden">
                    {p.thumbnail ? (
                      <img
                        src={p.thumbnail}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-700">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs text-indigo-400 font-medium">
                        {CATEGORY_LABELS[p.category]}
                      </span>
                    </div>
                    <h3 className="text-white font-semibold text-sm group-hover:text-indigo-300 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-indigo-400 font-bold mt-2">
                      {formatPrice(Number(p.price))}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="py-20 border-t border-border">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-white mb-4">Ready to get started?</h2>
          <p className="text-gray-500 mb-8">Create your account and start buying in minutes.</p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all glow-sm hover:glow-md"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-[10px] font-black">W</span>
            </div>
            <span className="text-sm text-gray-500">WORKS LABS</span>
          </div>
          <p className="text-xs text-gray-600">
            © {new Date().getFullYear()} WORKS LABS. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="/products" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">Products</Link>
            <Link href="/login"    className="text-xs text-gray-600 hover:text-gray-400 transition-colors">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
