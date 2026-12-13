"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, LogOut } from "lucide-react";
import LiquidGlassBackground from "@/components/effects/LiquidGlassBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import GlassCard from "@/components/ui/GlassCard";
import { setAuthenticated, verifyCredentials } from "@/lib/auth";
import { hideAdminPanel, revealAdminPanel } from "@/lib/adminPanel";
import { useAuthState } from "@/lib/usePortfolioStore";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isAuthed, hydrated, logout } = useAuthState();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const ok = await verifyCredentials(username, password);
      if (!ok) {
        setError("Invalid username or password.");
        return;
      }

      setAuthenticated(true);
      revealAdminPanel();
      router.push("/");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <LiquidGlassBackground />
      <Navbar />
      <main className="mx-auto mt-20 flex min-h-[60vh] w-[92%] max-w-md flex-col justify-center">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-2 text-sm text-mist/60 transition-colors hover:text-mist"
        >
          <ArrowLeft size={15} /> Back to portfolio
        </Link>

        <GlassCard>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-signal/30 bg-signal/15 text-signal">
              <Lock size={18} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight">
                Owner Access
              </h1>
              <p className="text-xs text-mist/55">
                Sign in to unlock project CRUD controls
              </p>
            </div>
          </div>

          {hydrated && isAuthed ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-200">
                You are already signed in.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/"
                  onClick={revealAdminPanel}
                  className="inline-flex items-center justify-center rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal2"
                >
                  Open CRUD Manager
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    hideAdminPanel();
                    logout();
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-mist/80 transition-colors hover:border-white/35"
                >
                  <LogOut size={15} /> Log out
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-username" className="text-sm text-mist/60">
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter username"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-mist outline-none transition-colors focus:border-signal"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="text-sm text-mist/60">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 pr-10 text-sm text-mist outline-none transition-colors focus:border-signal"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-mist/45 transition-colors hover:text-mist"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-signal/40 bg-signal/10 px-3 py-2 text-xs text-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-signal2 disabled:opacity-60"
              >
                {submitting ? "Verifying..." : "Sign in"}
              </button>
            </form>
          )}
        </GlassCard>
      </main>
      <Footer />
    </>
  );
}
