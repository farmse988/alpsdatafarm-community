"use client";

import { useState } from "react";
import api from "@/lib/api";
import { API_BASE } from "@/lib/config";
import { useRouter } from "next/navigation";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import SandboxTab from "@/components/connect/SandboxTab";
import JupyterTab from "@/components/connect/JupyterTab";

// API_BASE sollte enden auf .../api/v1  (ohne trailing slash ideal)
const BACKEND_URL = API_BASE.replace(/\/+$/, "");

const ENDPOINTS = [
  { method: "POST", color: "text-blue-400",  path: "/auth/register/", desc: "Create user account" },
  { method: "POST", color: "text-blue-400",  path: "/auth/login/", desc: "Login (sets HttpOnly cookies)" },
  { method: "POST", color: "text-blue-400",  path: "/auth/refresh/", desc: "Refresh access cookie" },
  { method: "POST", color: "text-blue-400",  path: "/auth/logout/", desc: "Clear auth cookies" },
  { method: "GET",  color: "text-green-400", path: "/auth/me/", desc: "Current user profile" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/projects/", desc: "Owned and shared projects" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/project-categories/", desc: "Project categories" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/sites/", desc: "Project sites (GET supports optional WGS84 bbox filter; results are unpaginated)" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/farming-systems/", desc: "Farming systems" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/sampling/samples/", desc: "Owner-scoped field samples" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/sampling/sample-images/", desc: "Owner-scoped sample images" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/sampling/depths/", desc: "Sample depth reference data" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/sampling/sample-types/", desc: "Sample type reference data" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/lab/analyses/", desc: "Lab analyses" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/lab/types/", desc: "Lab analysis types" },
  { method: "GET / POST / PUT / PATCH / DELETE", color: "text-green-400", path: "/lab/devices/", desc: "Lab devices" },
  { method: "GET", color: "text-green-400", path: "/analytics/export/?project=<id>&format=<json|csv|xlsx>", desc: "Export project data" },
  { method: "POST", color: "text-blue-400", path: "/analytics/snapshots/", desc: "Create project export snapshot" },
  { method: "POST", color: "text-blue-400", path: "/analytics/snapshots/{id}/verify/", desc: "Verify snapshot hash" },
  { method: "GET", color: "text-green-400", path: "/analytics/summary/", desc: "KPI summary" },
];

export default function ConnectPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"api" | "sandbox" | "jupyter">("api");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const testConnection = async () => {
    setLoading(true);
    setStatus(null);
    try {
      await api.get("/"); 
      setStatus("✅ Connection successful");
    } catch {
      setStatus("❌ Connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 px-4 sm:px-6 py-6">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* HEADER */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-green-400">Connect</h1>
            <p className="text-neutral-500 text-sm mt-2">
              API access, code examples & Jupyter starter notebooks
            </p>
          </div>

          {/* TABS */}
          <div className="flex gap-2 border border-neutral-800 rounded-lg p-1 w-fit">
            {(["api", "sandbox", "jupyter"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm rounded-md transition capitalize ${
                  tab === t ? "bg-green-400 text-black font-medium" : "text-neutral-400 hover:text-white"
                }`}
              >
                {t === "api" ? "API" : t === "sandbox" ? "Code Sandbox" : "Jupyter examples"}
              </button>
            ))}
          </div>

          {/* ── API TAB ── */}
          {tab === "api" && (
            <div className="space-y-6">

              {/* CONNECTION TEST */}
              <div className="border border-neutral-800 rounded-xl p-6 space-y-4">
                <div>
                  <p className="text-white font-semibold text-lg">API Connection</p>
                  <p className="text-neutral-500 text-sm mt-1">
                    Cookie-based JWT REST API — use the examples with your own API instance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3">
                    <p className="text-neutral-500 text-xs mb-1">Base URL</p>
                    <code className="text-green-400">{BACKEND_URL}/</code>
                  </div>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3">
                    <p className="text-neutral-500 text-xs mb-1">Auth</p>
                    <code className="text-green-400">HttpOnly cookie JWT</code>
                  </div>
                  <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-3">
                    <p className="text-neutral-500 text-xs mb-1">Format</p>
                    <code className="text-green-400">JSON · CSV · XLSX</code>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={testConnection}
                    disabled={loading}
                    className="px-4 py-2 bg-green-400 text-black rounded-lg font-semibold hover:bg-green-300 transition disabled:opacity-50"
                  >
                    {loading ? "Testing..." : "Test Connection"}
                  </button>
                  <button
                    onClick={() => router.push("/connect/api")}
                    className="text-sm text-green-400 hover:text-green-300"
                  >
                    Full API Docs →
                  </button>
                </div>

                {status && <p className="text-sm text-neutral-300">{status}</p>}
              </div>

              {/* ENDPOINTS */}
              <div className="border border-neutral-800 rounded-xl p-6 space-y-4">
                <p className="text-white font-semibold">Available Endpoints</p>
                <div className="space-y-2">
                  {ENDPOINTS.map((e) => (
                    <div key={e.path} className="flex items-center gap-3 text-sm">
                      <span className={`font-mono font-bold text-[10px] w-44 flex-shrink-0 ${e.color}`}>
                        {e.method}
                      </span>
                      <code className="text-neutral-300 flex-1 min-w-0">{e.path}</code>
                      <span className="text-neutral-600 text-xs text-right">{e.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}


          {tab === "sandbox" && <SandboxTab />}

          {tab === "jupyter" && <JupyterTab baseUrl={BACKEND_URL} />}

        </div>
      </main>

      <Footer />
    </div>
  );
}