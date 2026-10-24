"use client";

import { docsI18n, type DocsSectionId, type DocsGroupKey, type DocsLang } from "@/lib/i18n/docs/docsI18n";

const GROUP_ORDER: DocsGroupKey[] = ["gettingStarted", "reference", "externalData"];

interface DocsSidebarProps {
  lang: DocsLang;
  activeSection: DocsSectionId;
  onScrollTo: (id: DocsSectionId) => void;
}

export default function DocsSidebar({ lang, activeSection, onScrollTo }: DocsSidebarProps) {
  const t = docsI18n[lang];
  const sectionIds = Object.keys(t.sections) as DocsSectionId[];

  return (
    <div className="p-4 space-y-5">
      {GROUP_ORDER.map((groupKey) => {
        const sectionsInGroup = sectionIds.filter(
          (id) => t.sections[id].group === groupKey
        );
        if (!sectionsInGroup.length) return null;

        return (
          <div key={groupKey}>
            <p className="text-xs text-neutral-600 uppercase tracking-widest mb-2 px-2">
              {t.groups[groupKey]}
            </p>
            <div className="space-y-0.5">
              {sectionsInGroup.map((id) => {
                const s = t.sections[id];
                return (
                  <button
                    key={id}
                    onClick={() => onScrollTo(id)}
                    className={`w-full text-left px-3 py-1.5 text-sm rounded transition flex items-center gap-2
                      ${activeSection === id
                        ? "bg-green-400/10 text-green-400 border-l-2 border-green-400"
                        : "text-neutral-500 hover:text-neutral-200 hover:bg-neutral-800/50"
                      }`}
                  >
                    <span className="text-xs">{s.icon}</span>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}