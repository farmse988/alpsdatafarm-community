"use client";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { API_BASE } from "@/lib/config";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n/langContext";
import { apiDocs, type ApiDocsSection } from "@/lib/i18n/connect/api_details/apiDocs";

const BACKEND_URL = API_BASE;

const SECTION_COLORS: Record<string, string> = {
  auth:      "text-blue-400",
  projects:  "text-green-400",
  geo:       "text-amber-400",
  sampling:  "text-purple-400",
  lab:       "text-cyan-400",
  analytics: "text-rose-400",
};

const METHOD_COLORS: Record<string, string> = {
  GET:    "bg-green-900/40 text-green-400 border border-green-800",
  POST:   "bg-blue-900/40 text-blue-400 border border-blue-800",
  PATCH:  "bg-amber-900/40 text-amber-400 border border-amber-800",
  DELETE: "bg-red-900/40 text-red-400 border border-red-800",
};

export default function ApiDocsPage() {
  const router = useRouter();
  const { lang } = useLang();
  const t = apiDocs[lang as keyof typeof apiDocs] ?? apiDocs.en;

  const sectionIds = Object.keys(t.sections) as ApiDocsSection[];

  const [activeSection, setActiveSection] = useState<ApiDocsSection>(sectionIds[0]);
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const currentSection = t.sections[activeSection];

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-8">

          {/* HEADER */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-green-400">{t.title}</h1>
              <p className="text-neutral-500 text-sm mt-2">{t.description}</p>
            </div>
            <button
              onClick={() => router.push("/connect")}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              {t.backToConnect}
            </button>
          </div>

          {/* BASE URL BANNER */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-neutral-500">{t.baseUrl}</span>
              <code className="text-green-400 font-mono">{BACKEND_URL}/</code>
            </div>
            <button
              onClick={() => copyText(BACKEND_URL + "/", "baseurl")}
              className="text-xs text-neutral-400 hover:text-white px-3 py-1 bg-neutral-800 rounded-md transition"
            >
              {copied === "baseurl" ? t.copied : t.copy}
            </button>
          </div>

          <div className="flex gap-6">

            {/* SIDEBAR NAV */}
            <div className="hidden sm:flex flex-col gap-1 w-44 flex-shrink-0">
              {sectionIds.map((id) => (
                <button
                  key={id}
                  onClick={() => { setActiveSection(id); setExpandedEndpoint(null); }}
                  className={`text-left px-3 py-2 text-sm rounded-lg transition
                    ${activeSection === id
                      ? "bg-neutral-800 text-white font-medium"
                      : "text-neutral-500 hover:text-white hover:bg-neutral-900"
                    }`}
                >
                  <span className={`${SECTION_COLORS[id]} mr-2`}>•</span>
                  {t.sections[id].label}
                </button>
              ))}
            </div>

            {/* MOBILE NAV */}
            <div className="sm:hidden flex gap-2 overflow-x-auto pb-1 w-full">
              {sectionIds.map((id) => (
                <button
                  key={id}
                  onClick={() => { setActiveSection(id); setExpandedEndpoint(null); }}
                  className={`flex-shrink-0 px-3 py-1.5 text-xs rounded-full transition
                    ${activeSection === id
                      ? "bg-green-400 text-black font-medium"
                      : "bg-neutral-800 text-neutral-300"
                    }`}
                >
                  {t.sections[id].label}
                </button>
              ))}
            </div>

            {/* CONTENT */}
            <div className="flex-1 space-y-3 min-w-0">

              <p className={`text-lg font-semibold ${SECTION_COLORS[activeSection]}`}>
                {currentSection.label}
              </p>

              {currentSection.endpoints.map((ep) => {
                const key = `${ep.method}-${ep.path}`;
                const isOpen = expandedEndpoint === key;

                return (
                  <div key={key} className="border border-neutral-800 rounded-xl overflow-hidden">

                    {/* ENDPOINT HEADER */}
                    <button
                      onClick={() => setExpandedEndpoint(isOpen ? null : key)}
                      className="w-full flex items-center gap-3 p-4 hover:bg-neutral-900 transition text-left"
                    >
                      <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${METHOD_COLORS[ep.method]}`}>
                        {ep.method}
                      </span>
                      <code className="text-sm text-neutral-200 flex-1 font-mono">{ep.path}</code>
                      <span className="text-xs text-neutral-500 hidden sm:block">{ep.desc}</span>
                      <span className="text-neutral-600 text-xs ml-2">{isOpen ? "▲" : "▼"}</span>
                    </button>

                    {/* EXPANDED */}
                    {isOpen && (
                      <div className="border-t border-neutral-800 p-4 space-y-4 bg-neutral-950">

                        <p className="text-sm text-neutral-400">{ep.desc}</p>

                        {/* REQUEST BODY */}
                        {ep.body && (
                          <div>
                            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">{t.requestBody}</p>
                            <div className="relative">
                              <pre className="text-xs text-neutral-300 bg-neutral-900 border border-neutral-800 rounded-lg p-3 overflow-x-auto">
                                {ep.body}
                              </pre>
                              <button
                                onClick={() => copyText(ep.body!, key + "-body")}
                                className="absolute top-2 right-2 text-xs text-neutral-500 hover:text-white px-2 py-0.5 bg-neutral-800 rounded"
                              >
                                {copied === key + "-body" ? "✓" : t.copy}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* RESPONSE */}
                        <div>
                          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">{t.response}</p>
                          <div className="relative">
                            <pre className="text-xs text-green-400/80 bg-neutral-900 border border-neutral-800 rounded-lg p-3 overflow-x-auto">
                              {ep.response}
                            </pre>
                            <button
                              onClick={() => copyText(ep.response, key + "-res")}
                              className="absolute top-2 right-2 text-xs text-neutral-500 hover:text-white px-2 py-0.5 bg-neutral-800 rounded"
                            >
                              {copied === key + "-res" ? "✓" : t.copy}
                            </button>
                          </div>
                        </div>

                        {/* CURL EXAMPLE */}
                        <div>
                          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-2">{t.curl}</p>
                          <div className="relative">
                            <pre className="text-xs text-neutral-400 bg-neutral-900 border border-neutral-800 rounded-lg p-3 overflow-x-auto">
                              {`curl -X ${ep.method} ${BACKEND_URL}${ep.path.replace("/api", "")} \\
  -H "Authorization: Bearer YOUR_TOKEN"${ep.body ? ` \\
  -H "Content-Type: application/json" \\
  -d '${ep.body.replace(/\n/g, "").replace(/  /g, " ")}'` : ""}`}
                            </pre>
                            <button
                              onClick={() => copyText(
                                `curl -X ${ep.method} ${BACKEND_URL}${ep.path.replace("/api", "")} -H "Authorization: Bearer YOUR_TOKEN"`,
                                key + "-curl"
                              )}
                              className="absolute top-2 right-2 text-xs text-neutral-500 hover:text-white px-2 py-0.5 bg-neutral-800 rounded"
                            >
                              {copied === key + "-curl" ? t.copied : t.copy}
                            </button>
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* BOTTOM LINKS */}
          <div className="flex gap-4 pt-4 border-t border-neutral-800">
            <button
              onClick={() => router.push("/connect")}
              className="text-sm text-green-400 hover:text-green-300 transition"
            >
              {t.backToConnect}
            </button>
            <button
              onClick={() => router.push("/connect")}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              {t.codeSandbox}
            </button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}