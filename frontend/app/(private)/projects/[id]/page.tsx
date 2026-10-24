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

      <main className="flex-1 p-6 space-y-10">

        {!project ? (
          <div className="text-neutral-400">
            {t.loading}
          </div>
        ) : (
          <>
            {/* TITLE */}
            <div>
              <h1 className="text-3xl font-bold text-green-400">
                {project.name}
              </h1>

              <p className="text-neutral-500 text-sm mt-1">
                {t.subtitle}
              </p>
            </div>

            {/* GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* SITES */}
              <button
                onClick={() => router.push(`/projects/${id}/sites`)}
                className="border border-neutral-800 rounded-xl p-6 text-left hover:border-green-400 transition"
              >
                <p className="text-green-400 text-2xl font-bold">📍</p>
                <p className="text-white font-semibold mt-2">
                  {t.sites.title}
                </p>
                <p className="text-neutral-500 text-sm">
                  {t.sites.desc}
                </p>
              </button>

              {/* SAMPLING */}
              <button
                onClick={() => router.push(`/projects/${id}/sampling`)}
                className="border border-neutral-800 rounded-xl p-6 text-left hover:border-green-400 transition"
              >
                <p className="text-green-400 text-2xl font-bold">🧪</p>
                <p className="text-white font-semibold mt-2">
                  {t.sampling.title}
                </p>
                <p className="text-neutral-500 text-sm">
                  {t.sampling.desc}
                </p>
              </button>

              {/* LAB */}
              <button
                onClick={() => router.push(`/projects/${id}/lab`)}
                className="border border-neutral-800 rounded-xl p-6 text-left hover:border-green-400 transition"
              >
                <p className="text-green-400 text-2xl font-bold">🧬</p>
                <p className="text-white font-semibold mt-2">
                  {t.lab.title}
                </p>
                <p className="text-neutral-500 text-sm">
                  {t.lab.desc}
                </p>
              </button>

              {/* ANALYTICS */}
              <button
                onClick={() => router.push(`/projects/${id}/analytics`)}
                className="border border-neutral-800 rounded-xl p-6 text-left hover:border-green-400 transition"
              >
                <p className="text-green-400 text-2xl font-bold">📊</p>
                <p className="text-white font-semibold mt-2">
                  {t.analytics.title}
                </p>
                <p className="text-neutral-500 text-sm">
                  {t.analytics.desc}
                </p>
              </button>

            </div>
          </>
        )}

      </main>

      <Footer />
    </div>
  );
}