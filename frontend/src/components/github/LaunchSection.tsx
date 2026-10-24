"use client";

import { useLang } from "@/lib/i18n/langContext";
import { ALPS_INSTALL } from "@/lib/i18n/github/alpsInstall";

export default function LaunchSection() {
    const { lang } = useLang();

    return (
        <section className="space-y-8">

            {/* HEADER */}
            <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">
                    🚀 Launch Platform
                </h2>
                <p className="text-sm text-neutral-500 max-w-2xl">
                    {lang === "de"
                        ? "Baue und starte den Stack mit Docker Compose. Bei der ersten Einrichtung sind Umgebungsdateien und Datenbankmigration erforderlich."
                        : "Build and start the stack with Docker Compose. Initial setup requires environment files and database migrations."}
                </p>
            </div>

            {/* Docker Compose commands */}
            <div className="border border-emerald-800/40 bg-emerald-950/20 rounded-2xl p-6 space-y-4">

                <div className="text-xs text-neutral-500 uppercase tracking-widest">
                    Docker Compose · Make
                </div>

                <code className="text-emerald-300 font-mono text-sm">
                    {ALPS_INSTALL.cli.base}
                </code>

                <div className="space-y-3 pt-3">
                    {ALPS_INSTALL.cli.examples.map((ex) => (
                        <div
                            key={ex.command}
                            className="flex items-center justify-between gap-4 border border-neutral-800 rounded-xl p-3 bg-neutral-950/40"
                        >
                            <div className="flex flex-col">
                                <span className="text-xs text-neutral-500">
                                    {ex.label}
                                </span>
                                <code className="text-xs text-neutral-300 font-mono">
                                    {ex.command}
                                </code>
                            </div>

                            <button
                                onClick={() => navigator.clipboard.writeText(ex.command)}
                                className="text-xs px-3 py-1 rounded-lg border border-neutral-700 text-neutral-300 hover:border-emerald-500/50 hover:text-white transition"
                            >
                                Copy
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <p className="text-xs text-neutral-500">
                {lang === "de"
                    ? ALPS_INSTALL.note.de
                    : ALPS_INSTALL.note.en}
            </p>

        </section>
    );
}