"use client";

import { useState } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

// ─── i18n ────────────────────────────────────────────────────────────────────
const t = {
  en: {
    title: "Create your account",
    subtitle: "Join the agricultural intelligence platform",
    username: "Username",
    email: "Email address",
    password: "Password",
    repeatPassword: "Confirm password",
    role: "Role",
    institution: "Institution",
    country: "Country",
    address: "Address",
    submit: "Create account",
    submitting: "Creating account…",
    haveAccount: "Already have an account?",
    login: "Sign in",
    tagline: "Secure access to soil intelligence platform",
    emailInvalid: "Invalid email address",
    passwordsMatch: "Passwords match",
    passwordsNoMatch: "Passwords do not match",
    strength: "Strength",
    strengthLabels: ["Very weak", "Weak", "Okay", "Good", "Strong", "Very strong"],
    roles: [
      { value: "farmer", label: "Farmer" },
      { value: "scientist", label: "Scientist" },
      { value: "student", label: "Student" },
      { value: "company", label: "Company" },
    ],
    errorDefault: "Registration failed",
    fillAll: "Please fill all fields correctly",
    placeholderInstitution: "University, company or organisation",
    placeholderCountry: "Austria, Germany…",
    placeholderAddress: "Street, city, postal code",
  },
  de: {
    title: "Konto erstellen",
    subtitle: "Werde Teil der Agrar-Intelligence-Plattform",
    username: "Benutzername",
    email: "E-Mail-Adresse",
    password: "Passwort",
    repeatPassword: "Passwort bestätigen",
    role: "Rolle",
    institution: "Institution",
    country: "Land",
    address: "Adresse",
    submit: "Konto erstellen",
    submitting: "Konto wird erstellt…",
    haveAccount: "Bereits ein Konto?",
    login: "Anmelden",
    tagline: "Sicherer Zugang zur Bodenintelligenz-Plattform",
    emailInvalid: "Ungültige E-Mail-Adresse",
    passwordsMatch: "Passwörter stimmen überein",
    passwordsNoMatch: "Passwörter stimmen nicht überein",
    strength: "Stärke",
    strengthLabels: ["Sehr schwach", "Schwach", "Ok", "Gut", "Stark", "Sehr stark"],
    roles: [
      { value: "farmer", label: "Landwirt" },
      { value: "scientist", label: "Wissenschaftler" },
      { value: "student", label: "Student" },
      { value: "company", label: "Unternehmen" },
    ],
    errorDefault: "Registrierung fehlgeschlagen",
    fillAll: "Bitte alle Felder korrekt ausfüllen",
    placeholderInstitution: "Universität, Unternehmen oder Organisation",
    placeholderCountry: "Österreich, Deutschland…",
    placeholderAddress: "Straße, Stadt, Postleitzahl",
  },
} as const;

type Lang = keyof typeof t;

// ─── helpers ─────────────────────────────────────────────────────────────────
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getStrength(pw: string) {
  let s = 0;
  if (pw.length > 6) s++;
  if (pw.length > 10) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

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

// ─── component ───────────────────────────────────────────────────────────────
export default function RegisterForm() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const tr = t[lang];

  const [form, setForm] = useState({
    username: "", email: "", password: "", repeatPassword: "",
    role: "farmer", institution: "", country: "", address: "",
  });
  const [focused, setFocused] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  function update(key: string, value: string) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  const emailInvalid = form.email.length > 0 && !isValidEmail(form.email);
  const strength = getStrength(form.password);
  const strengthColor = strength <= 1 ? "#ef4444" : strength <= 3 ? "#facc15" : "#4ade80";
  const passwordsMatch = form.password && form.repeatPassword && form.password === form.repeatPassword;

  const step1Valid =
    form.username.trim() &&
    isValidEmail(form.email) &&
    form.password.trim() &&
    form.repeatPassword.trim() &&
    passwordsMatch &&
    strength >= 2;

  const isFormValid = step1Valid;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid) {
      setError(tr.fillAll);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register/", {
        email: form.email,
        password: form.password,
        role: form.role,
        institution: form.institution,
        country: form.country,
        address: form.address,
      });
      // Cookie-JWT wie LoginForm
      await api.post("/auth/login/", {
        email: form.email,
        password: form.password,
      });
      router.push("/dashboard");
    } catch (err: any) {
      const data = err?.response?.data;
      const msg =
        data?.error?.message ||
        (typeof data?.error === "string" ? data.error : null) ||
        data?.detail ||
        tr.errorDefault;
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = (name: string, override?: string) => ({
    borderColor: override ? override
      : focused === name ? "rgba(74,222,128,0.5)"
        : "rgb(38,38,38)",
    boxShadow: focused === name ? "0 0 0 3px rgba(74,222,128,0.06)" : "none",
  });

  const baseInput = "w-full bg-black border rounded-xl px-4 py-3 text-white text-sm outline-none transition-all duration-300 placeholder:text-neutral-700";

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center px-6 py-12 overflow-hidden">

      {/* BG */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.07),transparent_55%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(34,197,94,0.04),transparent_50%)]" />
      <div className="absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:64px_64px]" />

      {/* PARTICLES */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="absolute w-1 h-1 rounded-full bg-green-400/20"
            style={{
              left: `${10 + i * 13}%`, top: `${15 + (i % 4) * 20}%`,
              animation: `floatP ${3.5 + i * 0.6}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`
            }} />
        ))}
      </div>

      <style>{`
        @keyframes floatP {
          0%,100% { transform:translateY(0) scale(1); opacity:.2; }
          50% { transform:translateY(-14px) scale(1.4); opacity:.5; }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(20px); }
          to { opacity:1; transform:translateY(0); }
        }
        @keyframes shimmer {
          0% { background-position:-200% center; }
          100% { background-position:200% center; }
        }
        .su { animation: slideUp .45s ease both; }
        .su1 { animation-delay:.04s; }
        .su2 { animation-delay:.08s; }
        .su3 { animation-delay:.12s; }
        .su4 { animation-delay:.16s; }
        .su5 { animation-delay:.20s; }
        .su6 { animation-delay:.24s; }
        .su7 { animation-delay:.28s; }
        .su8 { animation-delay:.32s; }
        .su9 { animation-delay:.36s; }
        .loading-shimmer {
          background:linear-gradient(90deg,#4ade80,#86efac,#4ade80);
          background-size:200% auto;
          animation:shimmer 1.2s linear infinite;
        }
        select option { background:#0a0a0a; color:#fff; }
        .step-pill { transition: all .3s ease; }
      `}</style>

      <div className="relative w-full max-w-md">

        {/* LANG */}
        <div className="su flex justify-end mb-6">
          <button onClick={() => setLang(lang === "en" ? "de" : "en")}
            className="px-4 py-2 rounded-xl border border-neutral-800 bg-neutral-900/60 text-xs uppercase tracking-[0.2em] text-neutral-400 hover:border-green-500/30 hover:text-green-400 transition-all duration-300">
            {lang === "en" ? "DE" : "EN"}
          </button>
        </div>

        {/* CARD */}
        <div className="su su1 bg-neutral-950 border border-neutral-800 rounded-2xl p-8 shadow-[0_0_80px_rgba(34,197,94,0.05)]">

          {/* HEADER */}
          <div className="su su2 flex flex-col items-center mb-8">
            <MountainLogo />
            <h1 className="mt-4 text-2xl font-bold text-white tracking-tight">{tr.title}</h1>
            <p className="mt-1 text-sm text-neutral-500">{tr.subtitle}</p>
          </div>

          {/* STEP INDICATOR */}
          <div className="su su3 flex items-center gap-3 mb-8">
            {[1, 2].map((s) => (
              <button key={s} onClick={() => { if (s === 2 && step1Valid) setStep(2); if (s === 1) setStep(1); }}
                className="step-pill flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs"
                style={{
                  borderColor: step === s ? "rgba(74,222,128,0.4)" : "rgb(38,38,38)",
                  background: step === s ? "rgba(74,222,128,0.08)" : "transparent",
                  color: step === s ? "#4ade80" : "#525252",
                }}>
                <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                  style={{ background: step === s ? "#4ade80" : "#262626", color: step === s ? "#000" : "#525252" }}>
                  {s}
                </span>
                {s === 1 ? (lang === "en" ? "Account" : "Konto") : (lang === "en" ? "Profile" : "Profil")}
              </button>
            ))}
            <div className="flex-1 h-px bg-neutral-800" />
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/10 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* ── STEP 1 ── */}
            {step === 1 && <>

              {/* USERNAME */}
              <div className="su su4">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.username}</label>
                <input className={baseInput} style={inputStyle("username")}
                  value={form.username} placeholder="alpsfarm_user"
                  onFocus={() => setFocused("username")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("username", e.target.value)} autoComplete="username" />
              </div>

              {/* EMAIL */}
              <div className="su su5">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.email}</label>
                <input className={baseInput}
                  style={inputStyle("email", emailInvalid ? "rgba(239,68,68,0.5)" : undefined)}
                  value={form.email} placeholder="you@example.com" type="email"
                  onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("email", e.target.value)} autoComplete="email" />
                {emailInvalid && <p className="text-xs text-red-400 mt-1.5">{tr.emailInvalid}</p>}
              </div>

              {/* PASSWORD */}
              <div className="su su6">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.password}</label>
                <input className={baseInput} style={inputStyle("password")}
                  value={form.password} type="password" placeholder="••••••••"
                  onFocus={() => setFocused("password")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("password", e.target.value)} autoComplete="new-password" />
                {form.password && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-neutral-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${(strength / 5) * 100}%`, background: strengthColor }} />
                    </div>
                    <p className="text-xs text-neutral-500">
                      {tr.strength}: <span style={{ color: strengthColor }}>{tr.strengthLabels[strength]}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* REPEAT */}
              <div className="su su7">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.repeatPassword}</label>
                <input className={baseInput}
                  style={inputStyle("repeat", form.repeatPassword
                    ? passwordsMatch ? "rgba(74,222,128,0.5)" : "rgba(239,68,68,0.5)"
                    : undefined)}
                  value={form.repeatPassword} type="password" placeholder="••••••••"
                  onFocus={() => setFocused("repeat")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("repeatPassword", e.target.value)} autoComplete="new-password" />
                {form.repeatPassword && (
                  <p className="text-xs mt-1.5" style={{ color: passwordsMatch ? "#4ade80" : "#f87171" }}>
                    {passwordsMatch ? tr.passwordsMatch : tr.passwordsNoMatch}
                  </p>
                )}
              </div>

              {/* NEXT */}
              <button type="button" disabled={!step1Valid}
                onClick={() => setStep(2)}
                className="w-full mt-2 py-3 rounded-xl text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(74,222,128,0.25)] disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed"
                style={{ background: "#4ade80" }}>
                {lang === "en" ? "Continue →" : "Weiter →"}
              </button>
            </>}

            {/* ── STEP 2 ── */}
            {step === 2 && <>

              {/* ROLE */}
              <div className="su su4">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.role}</label>
                <div className="grid grid-cols-2 gap-2">
                  {tr.roles.map((r) => (
                    <button key={r.value} type="button"
                      onClick={() => update("role", r.value)}
                      className="py-2.5 px-3 rounded-xl border text-sm transition-all duration-200"
                      style={{
                        borderColor: form.role === r.value ? "rgba(74,222,128,0.5)" : "rgb(38,38,38)",
                        background: form.role === r.value ? "rgba(74,222,128,0.08)" : "transparent",
                        color: form.role === r.value ? "#4ade80" : "#737373",
                      }}>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* INSTITUTION */}
              <div className="su su5">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.institution}</label>
                <input className={baseInput} style={inputStyle("institution")}
                  value={form.institution} placeholder={tr.placeholderInstitution}
                  onFocus={() => setFocused("institution")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("institution", e.target.value)} />
              </div>

              {/* COUNTRY */}
              <div className="su su6">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.country}</label>
                <input className={baseInput} style={inputStyle("country")}
                  value={form.country} placeholder={tr.placeholderCountry}
                  onFocus={() => setFocused("country")} onBlur={() => setFocused(null)}
                  onChange={(e) => update("country", e.target.value)} />
              </div>

              {/* ADDRESS */}
              <div className="su su7">
                <label className="block text-xs uppercase tracking-[0.15em] text-neutral-500 mb-2">{tr.address}</label>
                <textarea
                  className={`${baseInput} h-24 resize-none`}
                  style={inputStyle("address")}
                  value={form.address}
                  placeholder={tr.placeholderAddress}
                  onFocus={() => setFocused("address")}
                  onBlur={() => setFocused(null)}
                  onChange={(e) => update("address", e.target.value)}
                />
              </div>

              {/* BACK + SUBMIT */}
              <div className="su su8 flex gap-3">
                <button type="button" onClick={() => setStep(1)}
                  className="flex-none px-5 py-3 rounded-xl border border-neutral-800 text-sm text-neutral-400 hover:border-neutral-600 hover:text-white transition-all duration-200">
                  ←
                </button>
                <button type="submit" disabled={loading || !isFormValid}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(74,222,128,0.25)] disabled:opacity-50 disabled:scale-100"
                  style={{ background: loading ? undefined : "#4ade80" }}>
                  {loading ? (
                    <span className="loading-shimmer inline-block w-full rounded-xl text-transparent select-none">{tr.submit}</span>
                  ) : tr.submit}
                </button>
              </div>
            </>}

          </form>

          {/* LOGIN LINK */}
          <p className="mt-6 text-center text-sm text-neutral-500">
            {tr.haveAccount}{" "}
            <Link href="/login" className="text-green-400 hover:text-green-300 transition-colors font-medium">
              {tr.login} →
            </Link>
          </p>

        </div>

        {/* TAGLINE */}
        <p className="mt-6 text-center text-xs text-neutral-600 tracking-wide">{tr.tagline}</p>

      </div>
    </div>
  );
}