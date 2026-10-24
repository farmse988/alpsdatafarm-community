"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";
import { API_BASE } from "@/lib/config";


import { useLang } from "@/lib/i18n/langContext";
import { sitesDirectoryText } from "@/lib/i18n/project/sitesDirectory";

export default function SitesDirectoryPage() {
  const { id: projectId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { lang } = useLang();
  const t = sitesDirectoryText[lang];

  const highlightId = searchParams.get("highlight");

  const [sites, setSites] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [systems, setSystems] = useState<any[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api.get("/sites/")
      .then((res) => {
        const projectSites = res.data.filter(
          (site: any) => String(site.project) === String(projectId)
        );

        setSites(projectSites);
        setFiltered(projectSites);
      })
      .catch(console.error);
  }, [projectId]);

  useEffect(() => {
    api.get("/farming-systems/")
      .then((res) => setSystems(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!filter) {
      setFiltered(sites);
      return;
    }

    setFiltered(
      sites.filter(
        (s) => s.farming_system?.name === filter
      )
    );
  }, [filter, sites]);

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

        {/* FILTER */}
        <div className="border border-neutral-800 rounded-xl p-4">

          <p className="text-sm text-neutral-400 mb-2">
            {t.filterLabel}
          </p>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full p-3 bg-black border border-neutral-800 rounded-md"
          >
            <option value="">{t.allSites}</option>

            {systems.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {filtered.map((site) => {
            const isHighlighted = highlightId == site.id;

            return (
              <button
                key={site.id}
                onClick={() =>
                  router.push(`/analytics/sites`)
                }
                className={`
                  text-left border rounded-xl p-5 transition active:scale-[0.98]
                  ${isHighlighted
                    ? "border-green-400 bg-green-950/20"
                    : "border-neutral-800 hover:border-green-400"
                  }
                `}
              >

                <div className="flex items-center justify-between">
                  <h2 className="text-white font-semibold text-lg">
                    {site.name}
                  </h2>

                  {isHighlighted && (
                    <span className="text-xs text-green-400">
                      {t.qr}
                    </span>
                  )}
                </div>

                <p className="text-neutral-500 text-sm mt-1">
                  {site.farming_system?.name || t.farmingSystemNone}
                </p>

                <p className="text-xs text-neutral-600 mt-3">
                  {site.lat}, {site.lng}
                </p>

                <div className="mt-3 flex gap-2 text-xs flex-wrap">

                  <span className="px-2 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-400">
                    🌍 {t.siteTag}
                  </span>

                  {site.farming_system?.name && (
                    <span className="px-2 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-green-400">
                      {site.farming_system.name}
                    </span>
                  )}

                </div>
              </button>
            );
          })}

        </div>

         {/* EXPORT */}
        <div className="border border-neutral-800 p-6 rounded-xl bg-neutral-950">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-2">
            {lang === "en" ? "Export" : "Export"}
          </p>

          <p className="text-sm text-neutral-400 mb-3">
            {lang === "en"
              ? "QR code PDF export is available in AlpsDataFarm Pro."
              : "QR-Code PDF Export ist in AlpsDataFarm Pro verfügbar."}
          </p>

          <a
            href="https://alpsdatafarm.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm text-green-400 hover:text-green-300 transition"
          >
            {lang === "en" ? "Learn more →" : "Mehr erfahren →"}
          </a>
        </div>


      </main >

    <Footer />
    </div >
  );
}