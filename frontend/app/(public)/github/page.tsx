"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import Roadmap from "@/components/github/Roadmap";
import LaunchSection from "@/components/github/LaunchSection";


// ─── i18n ─────────────────────────────────────────────────────────────────────
import { useLang } from "@/lib/i18n/langContext";
import { GitHubText } from "@/lib/i18n/github/GitHubText";

// ─── Data ──────────────────────────────────────────────────────────────────────
const GITHUB_URL = "https://github.com/farmse988/alpsdatafarm-community";

const CORE_MODULES = [
    {
        name: "core",
        icon: "🔐",
        desc: { en: "User management, authentication, project access control", de: "Nutzerverwaltung, Authentifizierung, Projektzugriffskontrolle" },
        color: "from-emerald-500/10 to-transparent border-emerald-500/30 text-emerald-400",
    },
    {
        name: "geo",
        icon: "🗺️",
        desc: {
            en: "Sites, farming systems, map layers (INVEKOS and Bodenkarte overlays loaded by the browser)",
            de: "Standorte, Anbausysteme, Kartenebenen (INVEKOS- und Bodenkarte-Overlays, vom Browser geladen)",
        },
        color: "from-sky-500/10 to-transparent border-sky-500/30 text-sky-400",
    },
    {
        name: "sampling",
        icon: "🌱",
        desc: { en: "Field soil samples, depth horizons, sample types and images", de: "Feldbodenproben, Tiefenhorizonte, Probentypen und Bilder" },
        color: "from-violet-500/10 to-transparent border-violet-500/30 text-violet-400",
    },
    {
        name: "lab",
        icon: "🔬",
        desc: { en: "Lab devices, analysis types, measurement results", de: "Laborgeräte, Analysetypen, Messergebnisse" },
        color: "from-cyan-500/10 to-transparent border-cyan-500/30 text-cyan-400",
    },
    {
        name: "analytics_core",
        icon: "📊",
        desc: {
            en: "KPI summary, project-scoped analytical export (super merge), export snapshots",
            de: "KPI-Zusammenfassung, projektbezogener Analyse-Export (Super Merge), Export-Snapshots",
        },
        color: "from-amber-500/10 to-transparent border-amber-500/30 text-amber-400",
    },
];

// Core API endpoints — documented (open source only)
const API_GROUPS = [
  {
    group: "Auth & Users",
    icon: "🔑",
    color: "emerald",
    endpoints: [
      { method: "POST", path: "/api/v1/auth/login/", desc: { en: "Login — sets HttpOnly JWT cookies", de: "Login — setzt HttpOnly-JWT-Cookies" } },
      { method: "POST", path: "/api/v1/auth/register/", desc: { en: "Create a new user account", de: "Neues Benutzerkonto erstellen" } },
      { method: "POST", path: "/api/v1/auth/refresh/", desc: { en: "Refresh access cookie", de: "Access-Cookie erneuern" } },
      { method: "GET", path: "/api/v1/auth/me/", desc: { en: "Current user profile", de: "Aktuelles Benutzerprofil" } },
      { method: "POST", path: "/api/v1/auth/logout/", desc: { en: "Clear auth cookies", de: "Auth-Cookies löschen" } },
    ],
  },
  {
    group: "Projects",
    icon: "📁",
    color: "sky",
    endpoints: [
      { method: "GET", path: "/api/v1/projects/", desc: { en: "List projects", de: "Projekte auflisten" } },
      { method: "POST", path: "/api/v1/projects/", desc: { en: "Create project", de: "Projekt erstellen" } },
      { method: "GET", path: "/api/v1/projects/{id}/", desc: { en: "Project details", de: "Projektdetails" } },
      { method: "PATCH", path: "/api/v1/projects/{id}/", desc: { en: "Update project", de: "Projekt aktualisieren" } },
      { method: "DELETE", path: "/api/v1/projects/{id}/", desc: { en: "Delete project", de: "Projekt löschen" } },
      { method: "GET", path: "/api/v1/project-categories/", desc: { en: "List categories", de: "Kategorien auflisten" } },
    ],
  },
  {
    group: "Geo / Sites",
    icon: "📍",
    color: "violet",
    endpoints: [
      { method: "GET", path: "/api/v1/sites/?bbox=west,south,east,north", desc: { en: "List sites in WGS84 map bounds; bbox results are unpaginated", de: "Standorte innerhalb einer WGS84-Bounding-Box auflisten; Ergebnisse ohne Pagination" } },
      { method: "POST", path: "/api/v1/sites/", desc: { en: "Create site", de: "Standort erstellen" } },
      { method: "GET", path: "/api/v1/farming-systems/", desc: { en: "List farming systems", de: "Anbausysteme auflisten" } },
    ],
  },
  {
    group: "Sampling",
    icon: "🌿",
    color: "teal",
    endpoints: [
      { method: "GET", path: "/api/v1/sampling/samples/", desc: { en: "List field samples", de: "Feldproben auflisten" } },
      { method: "POST", path: "/api/v1/sampling/samples/", desc: { en: "Create soil sample", de: "Bodenprobe anlegen" } },
      { method: "GET", path: "/api/v1/sampling/depths/", desc: { en: "List depth levels", de: "Tiefenstufen auflisten" } },
      { method: "GET", path: "/api/v1/sampling/sample-types/", desc: { en: "List sample types", de: "Probentypen auflisten" } },
      { method: "GET", path: "/api/v1/sampling/sample-images/", desc: { en: "List sample images", de: "Probenbilder auflisten" } },
    ],
  },
  {
    group: "Lab",
    icon: "🔬",
    color: "cyan",
    endpoints: [
      { method: "GET", path: "/api/v1/lab/analyses/", desc: { en: "List lab analyses", de: "Laboranalysen auflisten" } },
      { method: "GET", path: "/api/v1/lab/types/", desc: { en: "List analysis types", de: "Analysetypen auflisten" } },
      { method: "GET", path: "/api/v1/lab/devices/", desc: { en: "List lab devices", de: "Laborgeräte auflisten" } },
    ],
  },
  {
  group: "Analytics",
  icon: "📈",
  color: "amber",
  endpoints: [
    {
      method: "GET",
      path: "/api/v1/analytics/summary/",
      desc: { en: "KPI summary", de: "KPI-Zusammenfassung" },
    },
    {
      method: "GET",
      path: "/api/v1/analytics/export/?project=<id>",
      desc: {
        en: "Project-scoped analytical export (super merge), JSON by default",
        de: "Projektbezogener Analyse-Export (Super Merge), standardmäßig JSON",
      },
    },
    {
      method: "GET",
      path: "/api/v1/analytics/export/?project=<id>&format=csv|xlsx",
      desc: {
        en: "Same export as CSV or XLSX",
        de: "Derselbe Export als CSV oder XLSX",
      },
    },
    {
      method: "POST",
      path: "/api/v1/analytics/snapshots/",
      desc: {
        en: "Create a snapshot: canonicalised export payload with its SHA-256 digest",
        de: "Snapshot erstellen: kanonisierter Export mit SHA-256-Digest",
      },
    },
    {
      method: "POST",
      path: "/api/v1/analytics/snapshots/{id}/verify/",
      desc: {
        en: "Verify the live export against the stored snapshot",
        de: "Aktuellen Export mit dem gespeicherten Snapshot vergleichen",
      },
    },
  ],
},
];

const METHOD_COLORS: Record<string, string> = {
    GET: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    POST: "text-sky-400 bg-sky-500/10 border-sky-500/30",
    PUT: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    DELETE: "text-rose-400 bg-rose-500/10 border-rose-500/30",
    PATCH: "text-violet-400 bg-violet-500/10 border-violet-500/30",
};

const STACK = [
  { layer: "Backend", icon: "⚙️", tech: "Django + Django REST Framework", detail: "Python 3.12" },
  { layer: "Auth", icon: "🔒", tech: "SimpleJWT", detail: "Cookie-based JWT authentication" },
  { layer: "Frontend", icon: "⚡", tech: "Next.js 16 + TypeScript", detail: "App Router" },
  { layer: "Styling", icon: "🎨", tech: "Tailwind CSS", detail: "Dark theme" },
  { layer: "Maps", icon: "🗺️", tech: "MapLibre GL JS", detail: "Vector tiles" },
  { layer: "Database", icon: "🗄️", tech: "PostgreSQL + PostGIS", detail: "via Django ORM" },
  { layer: "Analytics", icon: "📊", tech: "Django ORM", detail: "Application-layer export (KPIs and tables)" },
  { layer: "External", icon: "🌐", tech: "INVEKOS, Bodenkarte, Stadia Maps", detail: "Third-party map services, loaded by the browser"},
];

const CONTRIBUTE_STEPS = [
  {
    step: "01",
    title: { en: "Fork the repository", de: "Repository forken" },
    code: "gh repo fork farmse988/alpsdatafarm-community",
  },
  {
    step: "02",
    title: { en: "Copy environment files", de: "Umgebungsdateien kopieren" },
    code: `cp backend/env.example backend/.env
cp frontend/env.example frontend/.env

# backend/.env — SECRET_KEY, DEBUG, DB_*, ALLOWED_HOSTS
# frontend/.env — at minimum:
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_INSTANCE_NAME=Your Data Platform
NEXT_PUBLIC_INSTANCE_TAGLINE=Your tagline here`,
  },
  {
    step: "03",
    title: { en: "Start with Docker", de: "Mit Docker starten" },
    code: "make build\nmake migrate\nmake superuser",
  },
  {
    step: "04",
    title: { en: "Create a project category", de: "Projektkategorie anlegen" },
    code: "# Django Admin: http://localhost:8000/admin/\n# Projects → Project categories → Add (at least one)",
  },
  {
    step: "05",
    title: { en: "Create a feature branch", de: "Feature-Branch erstellen" },
    code: "git checkout -b feature/your-feature-name",
  },
  {
    step: "06",
    title: { en: "Open a Pull Request", de: "Pull Request öffnen" },
    code: "gh pr create --title 'feat: your feature' --body '...'",
  },
];


// ─── Helpers ───────────────────────────────────────────────────────────────────
function GithubIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
        </svg>
    );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function GitHubPage() {
    const router = useRouter();
    const [openGroup, setOpenGroup] = useState<string | null>("Auth & Users");


    const { lang } = useLang();
    const t = GitHubText[lang] ?? GitHubText.en;

    return (
        <div className="min-h-screen bg-[#050a08] text-white flex flex-col overflow-x-hidden">
            {/* ambient glow */}
            <div className="pointer-events-none fixed inset-0 z-0">
                <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full bg-emerald-600/5 blur-[120px]" />
                <div className="absolute top-[40%] right-0 w-[400px] h-[400px] rounded-full bg-sky-600/5 blur-[100px]" />
            </div>

            <Header />

            <main className="relative z-10 flex-1 px-4 sm:px-6 py-16">
                <div className="max-w-5xl mx-auto space-y-24">



                    {/* ── HERO ────────────────────────────────────── */}
                    <section className="space-y-7 pt-4">
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 border border-emerald-800/70 bg-emerald-950/30 px-3 py-1 rounded-full font-mono">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                {t.badge}
                            </span>
                            <span className="text-xs text-neutral-600 font-mono">{t.license}</span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight">
                            <span className="text-neutral-200">{t.heroTitle1}</span>
                            <br />
                            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                                {t.heroTitle2}
                            </span>
                        </h1>

                        <p className="text-neutral-400 text-sm leading-relaxed max-w-2xl">{t.heroDesc}</p>

                        <div className="flex flex-wrap gap-3">
                            <a
                                href={GITHUB_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-xl font-semibold text-sm hover:bg-neutral-100 transition-all shadow-lg shadow-white/5 hover:shadow-white/10"
                            >
                                <GithubIcon className="w-4 h-4" />
                                {t.viewGitHub}
                            </a>
                            <button
                                onClick={() => router.push("/docs")}
                                className="px-5 py-2.5 border border-neutral-700 rounded-xl text-sm text-neutral-300 hover:border-emerald-500/60 hover:text-white hover:bg-emerald-950/20 transition-all"
                            >
                                {t.readDocs}
                            </button>
                        </div>

                        {/* stat chips */}
                        <div className="flex flex-wrap gap-3 text-xs pt-1">
                            {[
                                { label: "License", value: "Apache 2.0" },
                                { label: "Language", value: "Python + TypeScript" },
                                { label: "Backend", value: "Django REST" },
                                { label: "Frontend", value: "Next.js 16" },
                            ].map((s) => (
                                <span
                                    key={s.label}
                                    className="inline-flex gap-1.5 items-center border border-neutral-800 bg-neutral-900/50 rounded-lg px-3 py-1 font-mono"
                                >
                                    <span className="text-neutral-600">{s.label}</span>
                                    <span className="text-neutral-400">{s.value}</span>
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* ── PRINCIPLES ─────────────────────────────── */}
                        <section className="space-y-6">
                        <h2 className="text-2xl font-bold text-white">{t.principlesTitle}</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {(t.principles ?? []).map((p) => (
                            <div
                                key={p.title}
                                className="border border-neutral-800 bg-neutral-900/40 rounded-2xl p-5 space-y-2"
                            >
                                <p className="text-sm font-semibold text-white">{p.title}</p>
                                <p className="text-neutral-500 text-xs leading-relaxed">{p.desc}</p>
                            </div>
                            ))}
                        </div>
                        </section>

                    {/* ── OPEN SOURCE CORE ────────────────────────── */}
                    <section className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white">{t.coreTitle}</h2>
                            <p className="text-neutral-500 text-sm mt-1">{t.coreDesc}</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {CORE_MODULES.map((mod) => (
                                <div
                                    key={mod.name}
                                    className={`relative border rounded-2xl p-5 bg-gradient-to-b overflow-hidden group hover:scale-[1.02] transition-transform ${mod.color}`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{mod.icon}</span>
                                                <code className="text-sm font-bold">{mod.name}/</code>
                                            </div>
                                            <p className="text-neutral-400 text-xs leading-relaxed">
                                                {mod.desc[lang]}
                                            </p>
                                        </div>
                                        <span className="text-xs text-neutral-600 border border-neutral-800 px-2 py-0.5 rounded-lg flex-shrink-0 font-mono">
                                            Apache 2.0
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── API REFERENCE ───────────────────────────── */}
                    <section className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white">{t.apiTitle}</h2>
                            <p className="text-neutral-500 text-sm mt-1">{t.apiDesc}</p>
                        </div>

                        {/* Auth / rate-limit info bar */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                            <div className="border border-neutral-800 bg-neutral-900/40 rounded-xl p-4 space-y-1">
                                <p className="text-neutral-600 uppercase tracking-widest text-[10px]">Authorization</p>
                                <p className="text-emerald-400">{t.authHeader}</p>
                            </div>
                            <div className="border border-neutral-800 bg-neutral-900/40 rounded-xl p-4 space-y-1">
                                <p className="text-neutral-600 uppercase tracking-widest text-[10px]">Response Header</p>
                                <p className="text-sky-400">{t.responseHeader}</p>
                            </div>
                            <div className="border border-neutral-800 bg-neutral-900/40 rounded-xl p-4 space-y-1">
                                <p className="text-neutral-600 uppercase tracking-widest text-[10px]">{t.rateLimitTitle}</p>
                                <p className="text-amber-400">
                                    {t.rateLimitAnonymous}
                                </p>
                                <p className="text-emerald-400">
                                    {t.rateLimitAuthenticated}
                                </p>
                            </div>
                        </div>

                        {/* Accordion groups */}
                        <div className="space-y-2">
                            {API_GROUPS.map((group) => {
                                const isOpen = openGroup === group.group;
                                return (
                                    <div
                                        key={group.group}
                                        className="border border-neutral-800 rounded-2xl overflow-hidden"
                                    >
                                        <button
                                            onClick={() => setOpenGroup(isOpen ? null : group.group)}
                                            className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-900/40 transition-colors text-left"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-lg">{group.icon}</span>
                                                <span className="text-sm font-semibold text-white">{group.group}</span>
                                                <span className="text-xs text-neutral-600 font-mono">
                                                    {group.endpoints.length} endpoints
                                                </span>
                                            </div>
                                            <svg
                                                className={`w-4 h-4 text-neutral-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </button>

                                        {isOpen && (
                                            <div className="border-t border-neutral-800 divide-y divide-neutral-800/60">
                                                {group.endpoints.map((ep) => (
                                                    <div
                                                        key={`${ep.method}-${ep.path}`}
                                                        className="flex items-center gap-4 px-5 py-3 hover:bg-neutral-900/20 transition-colors"
                                                    >
                                                        <span
                                                            className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded border flex-shrink-0 w-14 text-center ${METHOD_COLORS[ep.method] ?? "text-neutral-400 bg-neutral-800 border-neutral-700"}`}
                                                        >
                                                            {ep.method}
                                                        </span>
                                                        <code className="text-sm text-neutral-300 flex-shrink-0 w-80 sm:w-96 truncate font-mono">
                                                            {ep.path}
                                                        </code>
                                                        <p className="text-neutral-500 text-xs hidden sm:block">
                                                            {ep.desc[lang]}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* ── TECH STACK ──────────────────────────────── */}
                    <section className="space-y-6">
                        <h2 className="text-2xl font-bold text-white">{t.stackTitle}</h2>
                        <div className="border border-neutral-800 rounded-2xl overflow-hidden">
                            <table className="w-full text-sm">
                                <tbody className="divide-y divide-neutral-800/60">
                                    {STACK.map((s) => (
                                        <tr key={s.layer} className="hover:bg-neutral-900/30 transition-colors">
                                            <td className="px-5 py-3.5 w-10 text-lg">{s.icon}</td>
                                            <td className="px-2 py-3.5 text-neutral-500 w-28 text-xs">{s.layer}</td>
                                            <td className="px-3 py-3.5 text-white font-medium text-sm">{s.tech}</td>
                                            <td className="px-3 py-3.5 text-neutral-600 text-xs font-mono hidden sm:table-cell">
                                                {s.detail}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* ── CONTRIBUTING ────────────────────────────── */}
                    <section className="space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white">{t.contributeTitle}</h2>
                            <p className="text-neutral-500 text-sm mt-1">{t.contributeDesc}</p>
                        </div>
                        <div className="space-y-4">
                            {CONTRIBUTE_STEPS.map((s, i) => (
                                <div key={s.step} className="flex gap-4">
                                    <div className="flex flex-col items-center flex-shrink-0">
                                        <div className="w-8 h-8 rounded-full border border-emerald-700/60 bg-emerald-950/30 text-emerald-400 flex items-center justify-center text-xs font-bold font-mono">
                                            {s.step}
                                        </div>
                                        {i < CONTRIBUTE_STEPS.length - 1 && (
                                            <div className="w-px flex-1 bg-neutral-800 my-1.5" />
                                        )}
                                    </div>
                                    <div className="pb-4 flex-1 min-w-0">
                                        <p className="text-white text-sm font-medium mb-2">{s.title[lang]}</p>
                                        <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4 overflow-x-auto">
                                            <pre className="text-xs text-emerald-400/90 font-mono whitespace-pre leading-relaxed">
                                                {s.code}
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── LAUNCH SECTION ─────────────────────────────────── */}
                    <LaunchSection />

                    {/* ── ROADMAP ─────────────────────────────────── */}
                    <Roadmap />


                    {/* ── CTA ─────────────────────────────────────── */}
                    <section className="relative border border-neutral-800 rounded-2xl p-10 text-center space-y-5 bg-neutral-900/20 overflow-hidden">
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
                        </div>
                        <h3 className="text-2xl font-bold text-white">{t.ctaTitle}</h3>
                        <p className="text-neutral-500 text-sm max-w-xl mx-auto leading-relaxed">{t.ctaDesc}</p>
                        <div className="flex flex-wrap justify-center gap-3 pt-2">
                            <a
                                href={GITHUB_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black rounded-xl font-semibold text-sm hover:bg-neutral-100 transition-all"
                            >
                                <GithubIcon className="w-4 h-4" />
                                {t.starGitHub}
                            </a>
                            <a
                                href={`${GITHUB_URL}/issues`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2.5 border border-neutral-700 rounded-xl text-sm text-neutral-300 hover:border-emerald-500/50 hover:text-white hover:bg-emerald-950/20 transition-all"
                            >
                                {t.openIssue}
                            </a>
                            <a
                                href={`${GITHUB_URL}/discussions`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2.5 border border-neutral-700 rounded-xl text-sm text-neutral-300 hover:border-sky-500/50 hover:text-white hover:bg-sky-950/20 transition-all"
                            >
                                {t.discussions}
                            </a>
                        </div>
                    </section>

                </div>
            </main>

            <Footer />
        </div>
    );
}