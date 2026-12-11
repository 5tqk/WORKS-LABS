"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Logo from "@/components/ui/Logo";

export default function RegisterPage() {
  const router = useRouter();
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState(false);
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res  = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const data = await res.json();
      if (!data.success) { setError(data.error || "Registration failed."); }
      else { setSuccess(true); setTimeout(() => router.push("/login"), 2000); }
    } catch { setError("Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-50 pointer-events-none" />

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/"><Logo size="lg" /></Link>
          <h1 className="text-white font-bold text-lg mt-6">Create account</h1>
          <p className="text-gray-500 text-sm mt-1">Start buying in minutes</p>
        </div>

        <div className="bg-bg-card border border-border rounded-2xl p-7 shadow-card">
          {success ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-white font-bold mb-1">Account created!</p>
              <p className="text-gray-500 text-sm">Redirecting to login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: "Name",     type: "text",     value: name,     set: setName,     placeholder: "Your name",       min: 2 },
                { label: "Email",    type: "email",    value: email,    set: setEmail,    placeholder: "you@example.com", min: undefined },
                { label: "Password", type: "password", value: password, set: setPassword, placeholder: "Min. 8 characters", min: 8 },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{f.label}</label>
                  <input type={f.type} value={f.value} onChange={(e) => f.set(e.target.value)} required placeholder={f.placeholder} minLength={f.min}
                    className="w-full bg-bg-secondary border border-border text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition" />
                </div>
              ))}

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>
              )}

              <button type="submit" disabled={loading}
                className={cn("w-full bg-brand hover:bg-brand-dark text-white font-bold py-3 rounded-xl transition-all shadow-glow-sm hover:shadow-glow-md text-sm", loading && "opacity-60 cursor-not-allowed")}>
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}
          {!success && (
            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-brand hover:text-brand-light font-medium transition-colors">Sign In</Link>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
