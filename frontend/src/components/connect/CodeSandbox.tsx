"use client";

import { useState } from "react";
import { getCodeSnippets } from "@/components/connect/codeSnippets";
import { Environment } from "@/lib/i18n/connect/environments";

export default function CodeSandbox() {
  const [lang, setLang] = useState<"Python" | "R" | "curl">("Python");
  const [env, setEnv] = useState<Environment>("local");

  const CODE = getCodeSnippets(env);

  return (
    <div className="space-y-4">

      {/* ENV SWITCH */}
      <div className="flex gap-2">
        {["local", "cloud"].map((e) => (
          <button
            key={e}
            onClick={() => setEnv(e as Environment)}
            className={`px-3 py-1 text-xs rounded ${
              env === e ? "bg-green-400 text-black" : "bg-neutral-800"
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      {/* LANG SWITCH */}
      <div className="flex gap-2">
        {(["Python", "R", "curl"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`px-3 py-1 text-xs rounded ${
              lang === l ? "bg-green-400 text-black" : "bg-neutral-800"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* CODE */}
      <pre className="text-xs bg-black p-4 rounded border border-neutral-800 overflow-x-auto">
        {CODE[lang]}
      </pre>
    </div>
  );
}