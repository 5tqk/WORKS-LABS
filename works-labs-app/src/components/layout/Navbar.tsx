import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import Logo from "@/components/ui/Logo";

export default async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        <Link href="/" className="group">
          <Logo size="md" showText={true} />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link href="/products" className="text-sm text-gray-400 hover:text-white transition-colors">
            Products
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Dashboard
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  className="text-sm text-gray-500 hover:text-gray-300 px-3 py-1.5 rounded-lg border border-border hover:border-gray-600 transition-all"
                >
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-sm bg-brand hover:bg-brand-dark text-white font-semibold px-4 py-2 rounded-lg transition-all shadow-glow-sm hover:shadow-glow-md"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
