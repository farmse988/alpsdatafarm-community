"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import api from "@/lib/api";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import { useLang } from "@/lib/i18n/langContext";
import { projectLicensesText } from "@/lib/i18n/project/licenses";

type Visibility = "private" | "internal" | "public";

type DataLicense =
  | "cc_by"
  | "cc_by_sa"
  | "cc0"
  | "odc_by"
  | "odc_odbl"
  | "proprietary";

type State = {
  visibility: Visibility;
  data_license: DataLicense;
};

const guideLinks = [
  {
    name: "Creative Commons",
    desc: "Open content licensing framework",
    url: "https://creativecommons.org/licenses/",
  },
  {
    name: "Open Data Commons",
    desc: "Database licensing standards",
    url: "https://opendatacommons.org/licenses/",
  },
  {
    name: "EU Open Data Portal",
    desc: "European data policy",
    url: "https://data.europa.eu/en",
  },
  {
    name: "Open Government Licence",
    desc: "Public sector licensing",
    url: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
  },
];

export default function ProjectLicensesPage() {
  const { id } = useParams();
  const { lang } = useLang();

  const t = projectLicensesText[lang] ?? projectLicensesText.en;

  const [state, setState] = useState<State>({
    visibility: "private",
    data_license: "proprietary",
  });

  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof State>(key: K, value: State[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  async function load() {
    try {
      const res = await api.get(`/projects/${id}/`);
      setState({
        visibility: res.data.visibility,
        data_license: res.data.data_license,
      });
    } catch (e) {
      console.error(e);
    }
  }

  async function save() {
    setLoading(true);

    try {
      await api.patch(`/projects/${id}/license/`, state);

      setSaved(true);
      setTimeout(() => setSaved(false), 1200);
    } catch (e) {
      console.error(e);
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 space-y-10">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-400">
            {t.title}
          </h1>
          <p className="text-neutral-500 mt-2 text-sm sm:text-base">
            {t.subtitle}
          </p>
        </div>

        {/* SETTINGS CARD */}
        <section className="border border-neutral-800 rounded-2xl p-5 sm:p-6 space-y-6">

          <h2 className="text-lg font-semibold">
            {t.current}
          </h2>

          {/* VISIBILITY */}
          <div>
            <label className="text-sm text-neutral-400">
              {t.visibility}
            </label>

            <select
              value={state.visibility}
              onChange={(e) =>
                update("visibility", e.target.value as Visibility)
              }
              className="w-full mt-2 bg-black border border-neutral-700 rounded-xl px-4 py-3"
            >
              <option value="private">{t.visibilityOptions.private}</option>
              <option value="internal">{t.visibilityOptions.internal}</option>
              <option value="public">{t.visibilityOptions.public}</option>
            </select>
          </div>

          {/* DATA LICENSE */}
          <div>
            <label className="text-sm text-neutral-400">
              {t.dataLicense}
            </label>

            <select
              value={state.data_license}
              onChange={(e) =>
                update("data_license", e.target.value as DataLicense)
              }
              className="w-full mt-2 bg-black border border-neutral-700 rounded-xl px-4 py-3"
            >
              <option value="cc_by">CC BY</option>
              <option value="cc_by_sa">CC BY-SA</option>
              <option value="cc0">CC0</option>
              <option value="odc_by">ODC BY</option>
              <option value="odc_odbl">ODbL</option>
              <option value="proprietary">Proprietary</option>
            </select>
          </div>

          {/* SAVE */}
          <button
            onClick={save}
            disabled={loading}
            className="w-full sm:w-auto bg-green-400 text-black px-6 py-3 rounded-xl font-semibold hover:bg-green-300 transition"
          >
            {loading ? "..." : saved ? t.saved : t.save}
          </button>
        </section>

        {/* GUIDE */}
        <section className="space-y-4">

          <div>
            <h2 className="text-xl font-semibold text-green-400">
              {t.guideTitle}
            </h2>
            <p className="text-neutral-500 text-sm">
              {t.guideSub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {guideLinks.map((g) => (
              <a
                key={g.name}
                href={g.url}
                target="_blank"
                className="border border-neutral-800 rounded-2xl p-4 hover:border-green-400 hover:bg-neutral-900 transition"
              >
                <h3 className="font-semibold">{g.name}</h3>
                <p className="text-sm text-neutral-400 mt-1">
                  {g.desc}
                </p>
              </a>
            ))}
          </div>
        </section>

        {/* BACK */}
        <button
          onClick={() => window.history.back()}
          className="text-sm text-neutral-500 hover:text-white"
        >
          ← {t.back}
        </button>

      </main>

      <Footer />
    </div>
  );
}