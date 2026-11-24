"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { analyticsText } from "@/lib/i18n/project/analytics";

type Site = {
  id: number;
  project: number;
};

type Sample = {
  id: number;
  site?: {
    project?: number;
  };
};

export default function ProjectAnalyticsPage() {
  const params = useParams();
  const projectId = Number(params.id);

  const router = useRouter();

  const { lang } = useLang();
  const t = analyticsText[lang];

  const [sites, setSites] = useState<Site[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!projectId) return;

    setLoading(true);

    Promise.all([api.get("/sites/"), api.get("sampling/samples/")])
      .then(([sitesRes, samplesRes]) => {
        const projectSites = sitesRes.data.filter(
          (s: Site) => String(s.project) === String(projectId)
        );

        const siteIds = projectSites.map((s: Site) => s.id);

        const projectSamples = samplesRes.data.filter(
          (s: any) => siteIds.includes(s.site)
        );

        setSites(projectSites);
        setSamples(projectSamples);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [projectId]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-5xl mx-auto w-full space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-green-400">
            {t.title}
          </h1>

          <p className="text-neutral-500 text-sm mt-1">
            {t.subtitle}
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <p className="text-neutral-500">{t.loading}</p>
        )}

        {/* SITES */}
        <button
          onClick={() =>
            router.push(
              `/projects/${projectId}/analytics/sites_directory`
            )
          }
          className="
            w-full text-left border border-neutral-800 rounded-2xl p-6
            hover:border-green-400 transition
            bg-gradient-to-b from-neutral-950 to-black
            active:scale-[0.98]
          "
        >
          <div className="flex items-center justify-between">
            <span className="text-green-400 text-2xl">📍</span>

            <span className="text-xs text-neutral-600">
              {sites.length} {t.sitesLabel}
            </span>
          </div>

          <h2 className="text-white font-semibold text-lg mt-4">
            {t.sites}
          </h2>

          <p className="text-neutral-500 text-sm mt-1">
            {t.sitesDesc}
          </p>
        </button>

        {/* SAMPLES */}
        <button
          onClick={() =>
            router.push(
              `/projects/${projectId}/analytics/samples_directory`
            )
          }
          className="
            w-full text-left border border-neutral-800 rounded-2xl p-6
            hover:border-green-400 transition
            bg-gradient-to-b from-neutral-950 to-black
            active:scale-[0.98]
          "
        >
          <div className="flex items-center justify-between">
            <span className="text-green-400 text-2xl">🧪</span>

            <span className="text-xs text-neutral-600">
              {samples.length} {t.samplesLabel}
            </span>
          </div>

          <h2 className="text-white font-semibold text-lg mt-4">
            {t.samples}
          </h2>

          <p className="text-neutral-500 text-sm mt-1">
            {t.samplesDesc}
          </p>
        </button>

        {/* LAB ANALYSES */}
        <button
          onClick={() =>
            router.push(`/projects/${projectId}/analytics/lab_directory`)
          }
          className="
            w-full text-left border border-neutral-800 rounded-2xl p-6
            hover:border-green-400 transition
            bg-gradient-to-b from-neutral-950 to-black
            active:scale-[0.98]
          "
        >
          <div className="flex items-center justify-between">
            <span className="text-green-400 text-2xl">🧫</span>

            <span className="text-xs text-neutral-600">{t.labLabel}</span>
          </div>

          <h2 className="text-white font-semibold text-lg mt-4">{t.lab}</h2>

          <p className="text-neutral-500 text-sm mt-1">{t.labDesc}</p>
        </button>

      </main>

      <Footer />
    </div>
  );
}