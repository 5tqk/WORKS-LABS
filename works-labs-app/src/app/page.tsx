export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-4">
          WORKS <span className="text-indigo-400">LABS</span>
        </h1>
        <p className="text-gray-400 text-lg mb-8">
          Premium digital products. Instant delivery.
        </p>
        <a
          href="/products"
          className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-lg transition-colors"
        >
          Browse Products
        </a>
      </div>
    </main>
  );
}
