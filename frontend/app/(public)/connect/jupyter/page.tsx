"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { useLang } from "@/lib/i18n/langContext";
import { jupyterWorkbenchI18n } from "@/lib/i18n/connect/jupyter_details/JupyterDetail";
import { NOTEBOOKS, INSTALL } from "@/components/connect/JupyterWorkbench/jupyterSnippetWorkbench";

export default function JupyterPage() {
  const router = useRouter();
  const [activeLang, setActiveLang] = useState<"Python" | "R">("Python");
  const [copied, setCopied] = useState<string | null>(null);

  const { lang } = useLang();
  const t = jupyterWorkbenchI18n[lang];

  const notebook = NOTEBOOKS[activeLang];

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 px-4 sm:px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-8">

          {/* HEADER */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-green-400">{t.title}</h1>
              <p className="text-neutral-500 text-sm mt-2 max-w-2xl">{t.description}</p>
            </div>
            <button
              onClick={() => router.push("/connect")}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              ← Back
            </button>
          </div>

          {/* DATASETS */}
          <div className="border border-neutral-800 rounded-xl p-5 space-y-3">
            <p className="text-white font-semibold">{t.datasetsTitle}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {t.datasets.map((d) => (
                <div key={d.label} className="border border-neutral-800 rounded-lg p-3 hover:border-green-400 transition">
                  <p className="text-green-400 font-semibold text-sm">{d.label}</p>
                  <p className="text-neutral-500 text-xs mt-0.5">{d.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* LANGUAGE SELECTOR */}
          <div className="flex items-center justify-between">
            <p className="text-white font-semibold">{t.notebookTitle ?? "Starter Notebook"}</p>
            <div className="flex gap-2">
              {(["Python", "R"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLang(lang)}
                  className={`px-4 py-1.5 text-sm rounded-full font-medium transition
                    ${activeLang === lang
                      ? "bg-green-400 text-black"
                      : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                    }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* INSTALL */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-neutral-500 mb-1">{t.install}</p>
              <code className="text-xs text-green-400">{INSTALL[activeLang]}</code>
            </div>
            <button
              onClick={() => copyText(INSTALL[activeLang], "install")}
              className="text-xs text-neutral-400 hover:text-white px-3 py-1 bg-neutral-800 rounded-md transition flex-shrink-0"
            >
              {copied === "install" ? "✓" : (t.copyInstall ?? "Copy")}
            </button>
          </div>

          {/* NOTEBOOK CELLS */}
          <div className="border border-neutral-800 rounded-xl overflow-hidden">

            {/* NOTEBOOK HEADER */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-neutral-800 bg-neutral-900">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <span className="text-xs text-neutral-500">
                alpsdatafarm_starter_{activeLang.toLowerCase()}.ipynb
              </span>
            </div>

            {/* CELLS */}
            <div className="divide-y divide-neutral-800/50">
              {notebook.cells.map((cell, i) => (
                <div key={i} className="group">
                  {cell.type === "markdown" ? (
                    <div className="px-5 py-4 bg-neutral-950/50">
                      <p className="text-neutral-400 text-xs whitespace-pre-line leading-relaxed">
                        {cell.content}
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      {/* CELL HEADER */}
                      <div className="flex items-center justify-between px-5 py-2 bg-neutral-900/50">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-neutral-600 font-mono">In [{i}]:</span>
                          <span className={`text-xs font-medium ${notebook.color}`}>
                            {cell.label}
                          </span>
                        </div>
                        <button
                          onClick={() => copyText(cell.content!, `cell-${i}`)}
                          className="text-xs text-neutral-600 hover:text-white px-2 py-0.5 bg-neutral-800 rounded opacity-0 group-hover:opacity-100 transition"
                        >
                          {copied === `cell-${i}` ? "✓ Copied" : "Copy"}
                        </button>
                      </div>

                      {/* CODE */}
                      <div className="px-5 py-4 bg-neutral-950 overflow-x-auto">
                        <pre className="text-xs text-neutral-300 leading-relaxed font-mono whitespace-pre">
                          {cell.content}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>

          {/* COPY ALL */}
          <div className="flex gap-3">
            <button
              onClick={() => copyText(
                notebook.cells
                  .filter((c) => c.type === "code")
                  .map((c) => `# ${c.label}\n${c.content}`)
                  .join("\n\n"),
                "all"
              )}
              className="px-5 py-2 bg-green-400 text-black rounded-lg font-semibold hover:bg-green-300 transition"
            >
              {copied === "all" ? "✓ Copied!" : (t.copyAll ?? `Copy Full ${activeLang} Notebook`)}
            </button>
            <button
              onClick={() => router.push("/connect/api")}
              className="px-5 py-2 border border-neutral-700 rounded-lg text-sm text-neutral-300 hover:border-green-400 hover:text-white transition"
            >
              {t.apiDocs}
            </button>
          </div>

          {/* HOW IT WORKS */}
          <div className="border border-neutral-800 rounded-xl p-6 space-y-3">
            <p className="text-white font-semibold">{t.howItWorksTitle}</p>
            <div className="space-y-2 text-sm text-neutral-500">
              {t.steps.map((s, idx) => (
                <p key={idx}>{`${idx + 1}. ${s}`}</p>
              ))}
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}