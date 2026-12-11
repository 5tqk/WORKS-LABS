import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/lib/auth";
import Logo from "@/components/ui/Logo";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen bg-bg-primary">
      <header className="bg-bg-primary/80 backdrop-blur-xl border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/"><Logo size="sm" /></Link>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">{session.user.name ?? session.user.email}</span>
            <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
              <button type="submit" className="text-sm text-gray-500 hover:text-gray-300 px-3 py-1.5 rounded-lg border border-border hover:border-gray-600 transition-all">
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="md:w-56 shrink-0">
            <nav className="space-y-1">
              {[
                { href: "/dashboard",           label: "Overview",     icon: "⊞" },
                { href: "/dashboard/purchases", label: "My Purchases", icon: "🛒" },
                { href: "/dashboard/licenses",  label: "My Licenses",  icon: "🔑" },
                { href: "/dashboard/settings",  label: "Settings",     icon: "⚙" },
              ].map((item) => (
                <Link key={item.href} href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-bg-card border border-transparent hover:border-border transition-all text-sm">
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
