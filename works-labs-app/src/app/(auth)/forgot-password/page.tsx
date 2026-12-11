"use client";
import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Logo from "@/components/ui/Logo";

export default function ForgotPasswordPage() {
  const [email,     setEmail]     = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  }

  return (
    <main className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-50 pointer-events-none" />

      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/"><Logo size="lg" /></Link>
          <h1 className="text-white font-bold text-lg mt-6">Reset your password</h1>
          <p className="text-gray-500 text-sm mt-1">We&apos;ll send you a reset link</p>
        </div>

        <div className="bg-bg-card border border-border rounded-2xl p-7 shadow-card">
          {submitted ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-white font-bold mb-1">Check your email</p>
              <p className="text-gray-500 text-sm mt-1">If that email is registered, you&apos;ll receive a reset link shortly.</p>
              <Link href="/login" className="inline-block mt-6 text-sm text-brand hover:text-brand-light transition-colors">
                ← Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Email</label>
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  required placeholder="you@example.com"
                  className="w-full bg-bg-secondary border border-border text-white placeholder-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className={cn("w-full bg-brand hover:bg-brand-dark text-white font-bold py-3 rounded-xl transition-all shadow-glow-sm hover:shadow-glow-md text-sm", loading && "opacity-60 cursor-not-allowed")}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-sm text-gray-500 hover:text-white transition-colors">← Back to Sign In</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
