"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { useLang } from "@/lib/i18n/langContext";
import { docsI18n, type DocsSectionId } from "@/lib/i18n/docs/docsI18n";
import DocsSidebar from "@/components/docs/DocsSidebar";
import DocsSections from "@/components/docs/DocsSections";

export default function DocsPage() {
  const router = useRouter();
  const { lang } = useLang();
  const t = docsI18n[lang as keyof typeof docsI18n] ?? docsI18n.en;

  const sectionIds = Object.keys(t.sections) as DocsSectionId[];

  const [activeSection, setActiveSection] = useState<DocsSectionId>(sectionIds[0]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const scrollTo = (id: DocsSectionId) => {
    setActiveSection(id);
    setSidebarOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white font-mono flex flex-col">

      {/* SHARED HEADER */}
      <Header />

      {/* DOCS SUB-NAV */}
      <nav className="sticky top-0 z-40 border-b border-neutral-800 bg-[#0f0f0f]/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 h-10 flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-neutral-500">
            <span className="text-neutral-700">|</span>
            <span className="text-neutral-400">Docs</span>
            <span className="text-neutral-700 hidden sm:block">|</span>
            <button onClick={() => scrollTo("datamodel")} className="hidden sm:block hover:text-white transition">
              {t.sections.datamodel.label}
            </button>
            <button onClick={() => scrollTo("workflow")} className="hidden sm:block hover:text-white transition">
              {t.sections.workflow.label}
            </button>
            <button onClick={() => scrollTo("lab")} className="hidden sm:block hover:text-white transition">
              {t.sections.lab.label}
            </button>
            <button onClick={() => scrollTo("invekos")} className="hidden sm:block hover:text-white transition">
              {t.sections.invekos.label}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/connect/api")}
              className="text-green-400 hover:text-green-300 transition border border-green-800 px-3 py-1 rounded text-xs"
            >
              {t.nav.apiLink}
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="sm:hidden text-neutral-400 text-sm"
            >
              ☰
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1">

        {/* SIDEBAR */}
        <aside className={`
          fixed sm:sticky top-[88px] h-[calc(100vh-88px)] w-56 flex-shrink-0
          bg-[#0f0f0f] border-r border-neutral-800 overflow-y-auto
          transition-transform z-40
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0"}
        `}>
          <DocsSidebar
            lang={lang as keyof typeof docsI18n}
            activeSection={activeSection}
            onScrollTo={scrollTo}
          />
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 px-6 sm:px-10 py-10 max-w-4xl">
          <DocsSections lang={lang as keyof typeof docsI18n} />

          {/* BOTTOM NAV */}
          <div className="border-t border-neutral-800 pt-8 mt-20 flex justify-between text-xs text-neutral-600">
            <span>{t.bottomNav.label}</span>
            <div className="flex gap-4">
              <button onClick={() => router.push("/connect/api")} className="hover:text-white transition">
                {t.bottomNav.apiRef}
              </button>
              <button onClick={() => router.push("/connect")} className="hover:text-white transition">
                {t.bottomNav.connect}
              </button>
            </div>
          </div>
        </main>

        {/* RIGHT TOC (large screens only) */}
        <div className="hidden xl:block w-48 flex-shrink-0 sticky top-[88px] h-fit p-6">
          <p className="text-xs text-neutral-600 uppercase tracking-widest mb-3">{t.toc}</p>
          <div className="space-y-1">
            {sectionIds.map((id) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`block text-left text-xs transition w-full
                  ${activeSection === id ? "text-green-400" : "text-neutral-600 hover:text-neutral-300"}`}
              >
                {t.sections[id].label}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* SHARED FOOTER */}
      <Footer />
    </div>
  );
}