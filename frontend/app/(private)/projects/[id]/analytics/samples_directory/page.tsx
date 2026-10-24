"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { API_BASE } from "@/lib/config";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import { useLang } from "@/lib/i18n/langContext";
import { samplesText } from "@/lib/i18n/project/samplesDirectory";

type Site = {
  id: number;
  name?: string;
};

type Sample = {
  id: number;
  site: number;
  soil_sample_type_name?: string;
  site_name?: string;
  depth_label?: string;
};

export default function SampleDirectoryPage() {
  const { id: projectId } = useParams();
  const router = useRouter();

  const { lang } = useLang();
  const t = samplesText[lang];

  const [samples, setSamples] = useState<Sample[]>([]);
  const [filtered, setFiltered] = useState<Sample[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [filterSite, setFilterSite] = useState("");

  // LOAD SITES
  useEffect(() => {
    api.get("/sites/").then((res) => {
      setSites(res.data);
    });
  }, []);

  // LOAD SAMPLES (project scoped backend filter)
  useEffect(() => {
    if (!projectId) return;

    api.get(`/samples/?project=${projectId}`).then((res) => {
      setSamples(res.data);
      setFiltered(res.data);
    });
  }, [projectId]);

  // FILTER LOGIC
  useEffect(() => {
    if (!filterSite) {
      const siteIds = sites.map((s) => s.id);
      setFiltered(samples.filter((s) => siteIds.includes(s.site)));
      return;
    }

    setFiltered(
      samples.filter((s) => String(s.site) === String(filterSite))
    );
  }, [filterSite, samples, sites]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-8">

        {/* TITLE */}
        <h1 className="text-3xl font-bold text-green-400">
          {t.title}
        </h1>

        {/* FILTER */}
        <div className="space-y-2">
          <p className="text-sm text-neutral-400">
            {t.filterLabel}
          </p>

          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="w-full p-3 bg-black border border-neutral-800 rounded-md"
          >
            <option value="">{t.filterAll}</option>

            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* GRID */}
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((s) => (
            <button
              key={s.id}
              onClick={() => router.push(`/analytics/lab`)}
              className="border border-neutral-800 p-5 rounded-xl hover:border-green-400 transition"
            >
              <h2 className="font-bold">
                {t.sample} #{s.id}
              </h2>

              <p className="text-sm text-green-400">
                {s.soil_sample_type_name}
              </p>

              <p className="text-xs text-neutral-500">
                {s.site_name}
              </p>

              <p className="text-xs text-neutral-400">
                {t.depth}: {s.depth_label}
              </p>
            </button>
          ))}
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