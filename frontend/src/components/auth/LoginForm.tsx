"use client";


import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthProvider";

const t = {
  en: {
    title: "Welcome back",
    subtitle: "Sign in to your workspace",
    email: "Email address",
    password: "Password",
    submit: "Sign in",
    noAccount: "No account yet?",
    register: "Create one",
    tagline: "Secure access to your self-hosted data platform",
    error: "Invalid credentials",
  },
  de: {
    title: "Willkommen zurück",
    subtitle: "Melde dich in deinem Workspace an",
    email: "E-Mail-Adresse",
    password: "Passwort",
    submit: "Anmelden",
    noAccount: "Noch kein Konto?",
    register: "Jetzt registrieren",
    tagline: "Sicherer Zugang zur selbst-gehosteten Datenplattform",
    error: "Ungültige Anmeldedaten",
  },
};

function MountainLogo() {
  return (
    <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl border border-green-500/20 bg-green-500/10">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-green-400">
        <path d="M3 19L9 10L12 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 19L16 7L21 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 19H21" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.35" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "de">("en");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);

  const tr = t[lang];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/login/", { email, password });
      router.replace("/dashboard");
      router.refresh();
    } catch (err: any) {
          const msg =
            err?.response?.data?.error?.message || tr.error;
          setError(msg);
        } finally {
          setLoading(false);
        }
  }

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center px-6 overflow-hidden">

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.07),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(34,197,94,0.04),transparent_50%)]" />
      <div className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="absolute w-1 h-1 rounded-full bg-green-400/30"
            style={{ left: `${15 + i * 14}%`, top: `${20 + (i % 3) * 25}%`,
              animation: `float ${3 + i * 0.7}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s` }} />
        ))}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); opacity: 0.3; }
          50% { transform: translateY(-12px) scale(1.3); opacity: 0.6; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .card { animation: slideUp 0.5s ease both; }
        .card-delay-1 { animation-delay: 0.05s; }
        .card-delay-2 { animation-delay: 0.1s; }
        .card-delay-3 { animation-delay: 0.15s; }
        .card-delay-4 { animation-delay: 0.2s; }
        .loading-shimmer {
          background: linear-gradient(90deg, #4ade80, #86efac, #4ade80);
          background-size: 200% auto;
          animation: shimmer 1.2s linear infinite;
        }
      `}</style>

      <div className="relative w-full max-w-md">

        <div className="card flex justify-end mb-6">
          <button onClick={() => setLang(lang === "en" ? "de" : "en")}
            className="px-4 py-2 rounded-xl border border-neutral-800 bg-neutral-900/60 text-xs uppercase tracking-[0.2em] text-neutral-400 hover:border-green-500/30 hover:text-green-400 transition-all duration-300">
            {lang === "en" ? "DE" : "EN"}
          </button>
        </div>

        <div className="card card-delay-1 bg-neutral-950 border border-neutral-800 rounded-2xl p-8 shadow-[0_0_80px_rgba(34,197,94,0.05)]">

          <div className="card card-delay-2 flex flex-col items-center mb-8">
            <MountainLogo />
            <h1 className="mt-4 text-2xl font-bold text-white tracking-tight">{tr.title}</h1>
            <p className="mt-1 text-sm text-neutral-500">{tr.subtitle}</p>
          </div>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/10 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="card card-delay-3 relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">
                {tr.email}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                className="w-full bg-black border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all duration-300 placeholder:text-neutral-700"
                style={{
                  borderColor: focused === "email" ? "rgba(74,222,128,0.5)" : "rgb(38,38,38)",
                  boxShadow: focused === "email" ? "0 0 0 3px rgba(74,222,128,0.06)" : "none",
                }}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="card card-delay-4 relative">
              <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">
                {tr.password}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                className="w-full bg-black border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all duration-300 placeholder:text-neutral-700"
                style={{
                  borderColor: focused === "password" ? "rgba(74,222,128,0.5)" : "rgb(38,38,38)",
                  boxShadow: focused === "password" ? "0 0 0 3px rgba(74,222,128,0.06)" : "none",
                }}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={loading}
              className="w-full mt-2 py-3 rounded-xl text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(74,222,128,0.3)] disabled:opacity-70 disabled:scale-100"
              style={{ background: loading ? undefined : "#4ade80" }}>
              {loading ? (
                <span className="loading-shimmer inline-block w-full h-full rounded-xl px-4 py-0 text-transparent select-none">
                  {tr.submit}
                </span>
              ) : tr.submit}
            </button>

          </form>

          <p className="mt-6 text-center text-sm text-neutral-500">
            {tr.noAccount}{" "}
            <Link href="/register" className="text-green-400 hover:text-green-300 transition-colors font-medium">
              {tr.register} →
            </Link>
          </p>

        </div>

        <p className="mt-6 text-center text-xs text-neutral-600 tracking-wide">{tr.tagline}</p>
      </div>
    </div>
  );
}