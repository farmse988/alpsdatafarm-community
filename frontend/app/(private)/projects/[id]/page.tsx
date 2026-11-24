
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { projectWorkspaceText } from "@/lib/i18n/project/projectWorkspace";

export default function ProjectWorkspacePage() {
  const { id } = useParams();
  const router = useRouter();

  const { lang } = useLang();
  const t = projectWorkspaceText[lang];

  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    api
      .get(`/projects/${id}/`)
      .then((res) => setProject(res.data))
      .catch(console.error);
  }, [id]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-7xl mx-auto p-6 md:p-8 space-y-10">

        {!project ? (
          <div className="text-neutral-400 py-10">
            {t.loading}
          </div>
        ) : (
          <>
            {/* PROJECT HEADER */}
            <section className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-neutral-500">
                {t.title}
              </p>

              <h1 className="text-3xl md:text-4xl font-bold text-green-400">
                {project.name}
              </h1>

              <p className="text-neutral-400 text-sm">
                {t.subtitle}
              </p>
            </section>

            {/* DATA MANAGEMENT */}
            <section className="space-y-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl md:text-2xl font-semibold text-white">
                    {t.management.title}
                  </h2>

                  <p className="text-neutral-500 text-sm mt-1">
                    {t.management.desc}
                  </p>
                </div>

                <span className="text-xs font-medium px-3 py-1.5 rounded-full
                  bg-green-500/10 text-green-400 border border-green-500/20">
                  {t.management.badge}
                </span>
              </div>

              {/* MANAGEMENT CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                {/* SITES */}
                <button
                  onClick={() => router.push(`/projects/${id}/sites`)}
                  className="group border border-neutral-800 rounded-xl p-6
                    text-left bg-neutral-950 hover:bg-neutral-900
                    hover:border-green-500/60 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">📍</span>

                    <span className="text-neutral-600 group-hover:text-green-400
                      group-hover:translate-x-1 transition-all">
                      →
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mt-5">
                    {t.sites.title}
                  </h3>

                  <p className="text-neutral-500 text-sm mt-2 leading-relaxed">
                    {t.sites.desc}
                  </p>

                  <p className="text-green-400 text-sm font-medium mt-5">
                    {t.sites.action}
                  </p>
                </button>

                {/* SAMPLING */}
                <button
                  onClick={() => router.push(`/projects/${id}/sampling`)}
                  className="group border border-neutral-800 rounded-xl p-6
                    text-left bg-neutral-950 hover:bg-neutral-900
                    hover:border-green-500/60 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">🧪</span>

                    <span className="text-neutral-600 group-hover:text-green-400
                      group-hover:translate-x-1 transition-all">
                      →
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mt-5">
                    {t.sampling.title}
                  </h3>

                  <p className="text-neutral-500 text-sm mt-2 leading-relaxed">
                    {t.sampling.desc}
                  </p>

                  <p className="text-green-400 text-sm font-medium mt-5">
                    {t.sampling.action}
                  </p>
                </button>

                {/* LAB */}
                <button
                  onClick={() => router.push(`/projects/${id}/lab`)}
                  className="group border border-neutral-800 rounded-xl p-6
                    text-left bg-neutral-950 hover:bg-neutral-900
                    hover:border-green-500/60 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">🧬</span>

                    <span className="text-neutral-600 group-hover:text-green-400
                      group-hover:translate-x-1 transition-all">
                      →
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white mt-5">
                    {t.lab.title}
                  </h3>

                  <p className="text-neutral-500 text-sm mt-2 leading-relaxed">
                    {t.lab.desc}
                  </p>

                  <p className="text-green-400 text-sm font-medium mt-5">
                    {t.lab.action}
                  </p>
                </button>

              </div>
            </section>

            {/* DATA ANALYTICS */}
            <section className="space-y-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl md:text-2xl font-semibold text-white">
                    {t.analytics.sectionTitle}
                  </h2>

                  <p className="text-neutral-500 text-sm mt-1">
                    {t.analytics.sectionDesc}
                  </p>
                </div>

                <span className="text-xs font-medium px-3 py-1.5 rounded-full
                  bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {t.analytics.badge}
                </span>
              </div>

              {/* ANALYTICS CARD */}
              <button
                onClick={() => router.push(`/projects/${id}/analytics`)}
                className="group w-full text-left border border-neutral-800
                  rounded-xl p-6 md:p-8 bg-gradient-to-r
                  from-neutral-950 to-neutral-900
                  hover:border-blue-500/60 transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">

                  <div className="w-16 h-16 shrink-0 rounded-xl
                    bg-blue-500/10 border border-blue-500/20
                    flex items-center justify-center text-3xl">
                    📊
                  </div>

                  <div className="flex-1 space-y-3">
                    <h3 className="text-xl md:text-2xl font-semibold text-white">
                      {t.analytics.title}
                    </h3>

                    <p className="text-neutral-400 text-sm leading-relaxed max-w-2xl">
                      {t.analytics.desc}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {t.analytics.features.map((feature) => (
                        <span
                          key={feature}
                          className="text-xs px-3 py-1.5 rounded-full
                            bg-neutral-800 text-neutral-300"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-blue-400
                    text-sm font-semibold shrink-0
                    group-hover:translate-x-1 transition-transform">
                    {t.analytics.action}
                    <span>→</span>
                  </div>

                </div>
              </button>
            </section>

          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
