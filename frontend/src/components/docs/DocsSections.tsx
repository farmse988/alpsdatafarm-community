"use client";

import { docsI18n, type DocsLang } from "@/lib/i18n/docs/docsI18n";

interface DocsSectionsProps {
  lang: DocsLang;
}

export default function DocsSections({ lang }: DocsSectionsProps) {
  const t = docsI18n[lang];
  const s = t.sections;

  return (
    <div className="space-y-20">

      {/* INTRODUCTION */}
      <section id="introduction" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.introduction.icon}</span> {s.introduction.badge}
          </div>
          <h1 className="text-3xl font-bold text-white">{s.introduction.title}</h1>
          <p className="text-neutral-400 text-sm leading-relaxed max-w-2xl">{s.introduction.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {s.introduction.cards.map((card) => (
            <div key={card.title} className="border border-neutral-800 rounded-lg p-4 bg-neutral-900/30">
              <div className="text-2xl mb-2">{card.icon}</div>
              <p className="text-white text-sm font-semibold">{card.title}</p>
              <p className="text-neutral-500 text-xs mt-1 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="border border-green-900/50 bg-green-950/20 rounded-lg p-4 text-sm text-green-300/80">
          <span className="font-bold text-green-400">{s.introduction.noteLabel}</span>{" "}
          {s.introduction.note}
        </div>
      </section>

      {/* CORE CONCEPTS */}
      <section id="concepts" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.concepts.icon}</span> {s.concepts.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.concepts.title}</h2>
        </div>

        <div className="space-y-4">
          {s.concepts.items.map((concept) => (
            <div key={concept.term} className={`border rounded-lg p-5 ${concept.color}`}>
              <div className="flex items-center gap-3 mb-3">
                <span className={`text-xs px-2 py-0.5 rounded font-mono ${concept.badge}`}>
                  {concept.term}
                </span>
              </div>
              <p className="text-neutral-300 text-sm leading-relaxed mb-3">{concept.desc}</p>
              <div className="flex flex-wrap gap-2">
                {concept.fields.map((f) => (
                  <code key={f} className="text-xs bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded">
                    {f}
                  </code>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.workflow.icon}</span> {s.workflow.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.workflow.title}</h2>
          <p className="text-neutral-400 text-sm">{s.workflow.description}</p>
        </div>

        <div className="space-y-3">
          {s.workflow.steps.map((item, i) => (
            <div key={item.step} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold flex-shrink-0 ${item.color}`}>
                  {item.step}
                </div>
                {i < s.workflow.steps.length - 1 && <div className="w-px flex-1 bg-neutral-800 my-1" />}
              </div>
              <div className="pb-6">
                <p className="text-white text-sm font-semibold">{item.title}</p>
                <p className="text-neutral-500 text-sm mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DATA MODEL */}
      <section id="datamodel" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.datamodel.icon}</span> {s.datamodel.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.datamodel.title}</h2>
          <p className="text-neutral-400 text-sm">{s.datamodel.description}</p>
        </div>

        <div className="border border-neutral-800 rounded-xl bg-neutral-950 p-6 overflow-x-auto">
          <pre className="text-xs text-neutral-400 leading-loose font-mono">{`
  User
   └── Project (owner)
        ├── ProjectMember (user, role: viewer|editor)
        └── Site
             ├── FarmingSystem (name)
             └── FieldSoilSample
                  ├── SoilSampleDepth (upper, lower, label)
                  ├── SoilSampleType (name)
                  └── LabAnalysis
                       ├── LabAnalysisType
                       │    ├── lab_device → LabDevice (name, location)
                       │    ├── method
                       │    └── unit
                       ├── raw_data
                       ├── final_data
                       └── date
`}</pre>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {s.datamodel.relations.map((rel) => (
            <div key={rel.from + rel.to} className="border border-neutral-800 rounded-lg p-3 text-xs bg-neutral-900/30">
              <div className="flex items-center gap-2 mb-1">
                <code className="text-green-400">{rel.from}</code>
                <span className="text-neutral-600">→</span>
                <code className="text-blue-400">{rel.to}</code>
                <span className="text-neutral-600 ml-auto">{rel.rel}</span>
              </div>
              <p className="text-neutral-600">{rel.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FIELD REFERENCE */}
      <section id="fields" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.fields.icon}</span> {s.fields.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.fields.title}</h2>
        </div>

        {s.fields.tables.map((table) => (
          <div key={table.model} className="border border-neutral-800 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-neutral-800 bg-neutral-900/50">
              <code className={`text-sm font-bold ${table.color}`}>{table.model}</code>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-neutral-800">
                  <th className="text-left px-5 py-2 text-neutral-600 font-normal w-40">{s.fields.thHead.field}</th>
                  <th className="text-left px-3 py-2 text-neutral-600 font-normal w-24">{s.fields.thHead.type}</th>
                  <th className="text-left px-3 py-2 text-neutral-600 font-normal">{s.fields.thHead.description}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/50">
                {table.fields.map((f) => (
                  <tr key={f.name} className="hover:bg-neutral-800/20">
                    <td className="px-5 py-2.5"><code className="text-green-400">{f.name}</code></td>
                    <td className="px-3 py-2.5"><code className="text-neutral-500">{f.type}</code></td>
                    <td className="px-3 py-2.5 text-neutral-400">{f.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      {/* GEO */}
      <section id="geo" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.geo.icon}</span> {s.geo.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.geo.title}</h2>
          <p className="text-neutral-400 text-sm leading-relaxed">{s.geo.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {s.geo.boxes.map((box) => (
            <div key={box.label} className="border border-neutral-800 rounded-lg p-4 bg-neutral-900/20">
              <p className="text-white text-xs font-semibold mb-2">{box.label}</p>
              <ul className="space-y-1">
                {box.items.map((item) => (
                  <li key={item} className="text-neutral-500 text-xs flex items-center gap-2">
                    <span className="text-green-600">–</span> {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* LAB */}
      <section id="lab" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.lab.icon}</span> {s.lab.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.lab.title}</h2>
        </div>

        <p className="text-neutral-400 text-sm leading-relaxed">{s.lab.description}</p>

        <div className="border border-neutral-800 rounded-xl bg-neutral-950 p-5">
          <pre className="text-xs text-neutral-400 leading-loose font-mono">{`
  FieldSoilSample
       │
       └── LabAnalysis ──── LabAnalysisType
                │                │
                ├── raw_data     ├── name
                ├── final_data   ├── method
                ├── date         ├── unit
                └── comment      ├── lab_device → LabDevice
                                 └── is_public (shared or private)
`}</pre>
        </div>

        <div className="border border-amber-900/40 bg-amber-950/10 rounded-lg p-4 text-sm text-amber-300/80">
          <span className="font-bold text-amber-400">{s.lab.noteLabel}</span>{" "}
          {s.lab.note}
        </div>
      </section>

      {/* INVEKOS */}
      <section id="invekos" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.invekos.icon}</span> {s.invekos.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.invekos.title}</h2>
        </div>

        <p className="text-neutral-400 text-sm leading-relaxed">{s.invekos.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {s.invekos.cards.map((card) => (
            <div key={card.title} className="border border-neutral-800 rounded-lg p-4 bg-neutral-900/20 space-y-2">
              <p className="text-white font-semibold">{card.title}</p>
              {"value" in card && <p className="text-neutral-500">{card.value}</p>}
              {"items" in card && card.items.map((item) => (
                <p key={item} className="text-neutral-500">{item}</p>
              ))}
              {"codes" in card && Array.isArray(card.codes) && card.codes.map((code: string) => (
                <code key={code} className="text-neutral-500 block">{code}</code>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* BODENKARTE */}
      <section id="bodenkarte" className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-green-400 text-xs uppercase tracking-widest">
            <span>{s.bodenkarte.icon}</span> {s.bodenkarte.badge}
          </div>
          <h2 className="text-2xl font-bold text-white">{s.bodenkarte.title}</h2>
        </div>

        <p className="text-neutral-400 text-sm leading-relaxed">{s.bodenkarte.description}</p>

        <div className="border border-neutral-800 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-neutral-800 bg-neutral-900/50">
            <p className="text-xs text-neutral-500">{s.bodenkarte.tableHead.layer}</p>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-neutral-800">
                <th className="text-left px-5 py-2 text-neutral-600 font-normal">{s.bodenkarte.tableHead.layer}</th>
                <th className="text-left px-3 py-2 text-neutral-600 font-normal">{s.bodenkarte.tableHead.key}</th>
                <th className="text-left px-3 py-2 text-neutral-600 font-normal">{s.bodenkarte.tableHead.description}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {s.bodenkarte.layers.map((row) => (
                <tr key={row.key} className="hover:bg-neutral-800/20">
                  <td className="px-5 py-2.5 text-white">{row.layer}</td>
                  <td className="px-3 py-2.5"><code className="text-green-400">{row.key}</code></td>
                  <td className="px-3 py-2.5 text-neutral-500">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-neutral-800 rounded-lg p-4 text-xs space-y-2 bg-neutral-900/20">
          <p className="text-neutral-500">{s.bodenkarte.resourceLabel}</p>
          <code className="text-green-400 block">https://bodenkarte.at/styles/{"{layer}"}.json</code>
          <code className="text-green-400 block">https://bodenkarte.at/data/bodenkarte-tiles/{"{z}/{x}/{y}"}.pbf</code>
          <p className="text-neutral-600 mt-2">{s.bodenkarte.source}</p>
        </div>
      </section>

    </div>
  );
}