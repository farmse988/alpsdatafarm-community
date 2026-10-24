"use client";

import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n/langContext";
import { jupyterI18n } from "@/lib/i18n/connect/jupyter";
import { getJupyterSnippet } from "@/components/connect/jupyterSnippet";





export default function JupyterTab({ baseUrl }: { baseUrl?: string }) {
  const router = useRouter();
 
  const { lang } = useLang();
  const t = jupyterI18n[lang];
  

  const code = getJupyterSnippet(baseUrl ?? "http://localhost:8000/api/v1");

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <p className="text-white font-semibold text-lg">{t.title}</p>
        <p className="text-neutral-500 text-sm mt-1">{t.description}</p>
      </div>

      {/* NOTEBOOK */}
      <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-5 overflow-x-auto">
        <pre className="text-xs text-neutral-300 whitespace-pre">
          {code}
        </pre>
      </div>

      {/* ACTIONS */}
      <div className="flex gap-3">
        <button
          onClick={() => router.push("/connect/jupyter")}
          className="px-5 py-2 bg-green-400 text-black rounded-lg font-semibold hover:bg-green-300 transition"
        >
          {t.openNotebook}
        </button>

        <button
          onClick={() => router.push("/connect/api")}
          className="px-5 py-2 border border-neutral-700 rounded-lg text-sm text-neutral-300 hover:border-green-400 hover:text-white transition"
        >
          {t.apiDocs}
        </button>
      </div>
    </div>
  );
}