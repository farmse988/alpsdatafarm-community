"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/langContext";
import { CODE_SNIPPETS } from "@/components/connect/codeSnippets";
import { sandboxText } from "@/lib/i18n/connect/sandbox";

type Lang = "Python" | "R" | "curl";

export default function SandboxTab() {
  const { lang } = useLang();
  const t = sandboxText[lang];

  const [activeLang, setActiveLang] = useState<Lang>("Python");
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(CODE_SNIPPETS[activeLang]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const columns = [
    "project",
    "site",
    "site_lat",
    "site_lng",
    "farming_system",
    "sample_type",
    "depth",
    "sampling_date",
    "analysis_type",
    "method",
    "unit",
    "final_data",
    "raw_data",
    "analysis_date",
    "lab_id",
    "comment",
  ];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <p className="text-white font-semibold text-lg">
          {t.title}
        </p>

        <p className="text-neutral-500 text-sm mt-1">
          {t.description}
        </p>
      </div>

      {/* EXPORT SCHEMA */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
        <p className="text-green-400 font-semibold text-sm">
          {t.exportTitle}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {columns.map((col) => (
            <code
              key={col}
              className="text-xs text-neutral-400 bg-neutral-800 px-2 py-1 rounded"
            >
              {col}
            </code>
          ))}
        </div>
      </div>

      {/* LANGUAGE SELECTOR */}
      <div className="flex gap-2">
        {(["Python", "R", "curl"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setActiveLang(l)}
            className={`px-4 py-1.5 text-sm rounded-full font-medium transition
              ${activeLang === l
                ? "bg-green-400 text-black"
                : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* CODE BLOCK */}
      <div className="relative">
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-5 overflow-x-auto">
          <pre className="text-xs text-neutral-300 whitespace-pre">
            {CODE_SNIPPETS[activeLang]}
          </pre>
        </div>

        <button
          onClick={copyCode}
          className="absolute top-3 right-3 px-3 py-1 text-xs bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-md"
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>

      {/* INSTALL */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
        <p className="text-neutral-400 text-xs font-semibold uppercase tracking-wide">
          {t.install}
        </p>

        {activeLang === "Python" && (
          <code className="text-xs text-green-400">
            {t.installPython}
          </code>
        )}

        {activeLang === "R" && (
          <code className="text-xs text-green-400">
            {t.installR}
          </code>
        )}

        {activeLang === "curl" && (
          <code className="text-xs text-green-400">
            {t.installCurl}
          </code>
        )}
      </div>
    </div>
  );
}