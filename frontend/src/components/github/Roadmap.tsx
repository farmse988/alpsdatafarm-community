"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n/langContext";
import { GitHubRoadmap } from "@/lib/i18n/github/GitHubRoadmap";

export default function Roadmap() {
    const { lang } = useLang();

    const [active, setActive] = useState("v01");

    const activeItem = GitHubRoadmap.find((r) => r.id === active);

    return (
        <div className="space-y-10">

            {/* HEADER */}
            <div className="space-y-2">
                <h2 className="text-xl font-bold text-white">Roadmap</h2>
                <p className="text-sm text-neutral-500 max-w-2xl">
                    Interactive development roadmap of the Open Core system.
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">

                {/* LEFT */}
                <div className="space-y-3 relative">
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-neutral-800/50" />

                    {GitHubRoadmap.map((r) => (
                        <button
                            key={r.id}
                            onClick={() => setActive(r.id)}
                            className={`relative w-full text-left p-4 rounded-xl border transition-all duration-300
                                ${r.colorClass}
                                ${active === r.id ? "scale-[1.02] shadow-lg" : "opacity-70 hover:opacity-100"}
                            `}
                        >
                            <div className={`absolute left-2 top-5 w-3 h-3 rounded-full ${r.dotClass}`} />

                            <div className="ml-6">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-sm text-white">
                                        {r.phase}
                                    </span>

                                    <span className={`text-[10px] px-2 py-0.5 rounded ${r.badgeClass}`}>
                                        {r.status[lang]}
                                    </span>
                                </div>

                                <div className="text-xs text-neutral-500 mt-1">
                                    {active === r.id ? "Active view" : "Click to view"}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* RIGHT */}
                <div className="md:col-span-2">
                    <div className={`rounded-2xl border p-6 ${activeItem?.colorClass}`}>

                        <h3 className="text-lg font-bold text-white mb-4">
                            {activeItem?.phase}
                        </h3>

                        <div className="space-y-3">
                            {(activeItem?.items?.[lang] ?? []).map((item, i) => (
                                <div key={i} className="flex gap-2 text-sm text-neutral-300">
                                    <span className="text-neutral-600">▹</span>
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 pt-4 border-t border-neutral-800 text-xs text-neutral-500">
                            {activeItem?.status[lang]}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}