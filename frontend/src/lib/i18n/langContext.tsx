"use client";

import { createContext, useContext, useState } from "react";

type Lang = "en" | "de";

const LangContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
} | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);

  if (!ctx) {
    throw new Error("useLang must be used inside LangProvider");
  }

  return ctx;
}