"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { useLang } from "@/lib/i18n/langContext";
import { LabText } from "@/lib/i18n/dashboard/dashboard_parts/LabTable";
import Link from "next/link";
import { Search, Download, FlaskConical } from "lucide-react";

type LabRow = {
  project?: string;
  site?: string;
  sample_id?: number;
  analysis_type?: string | null;
  method?: string | null;
  final_data?: string | number | null;
  unit?: string | null;
};

type ExportFormat = "json" | "csv" | "xlsx";

export default function LabTable() {
  const { lang } = useLang();
  const t = LabText[lang as keyof typeof LabText] ?? LabText.en;

  const [lab, setLab] = useState<LabRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [filter, setFilter] = useState("");

  // =========================
  // LOAD
  // =========================
  useEffect(() => {
    api
      .get("/analytics/export/json/")
      .then((res) => setLab(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  // =========================
  // FILTERED DATA
  // =========================
  const filtered = useMemo(() => {
    if (!filter) return lab;

    return lab.filter((row) =>
      [
        row.project,
        row.site,
        row.analysis_type,
        row.sample_id?.toString(),
      ]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase())
    );
  }, [lab, filter]);

  // =========================
  // STATS (clean, no methods!)
  // =========================
  const stats = useMemo(() => {
    return {
      samples: filtered.length,
      parameters: new Set(filtered.map((d) => d.analysis_type)).size,
      units: new Set(filtered.map((d) => d.unit)).size,
    };
  }, [filtered]);

  // =========================
  // EXPORT
  // =========================
  const exportData = async (format: ExportFormat) => {
    setExporting(format);

    try {
      const res = await api.get(`/analytics/export/${format}/`, {
        responseType: "blob",
      });

      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `lab-export.${format}`;
      a.click();

      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-10">

      <div className="max-w-7xl mx-auto space-y-10">

        {/* ========================= HERO ========================= */}
        <section className="relative rounded-3xl border border-neutral-900 p-10 overflow-hidden">

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.12),transparent_55%)]" />

          <div className="relative grid lg:grid-cols-2 gap-10">

            <div>
              <div className="flex items-center gap-3 text-green-400">
                <FlaskConical size={20} />
                <span className="uppercase tracking-[0.3em] text-xs">
                  Laboratory
                </span>
              </div>

              <h1 className="text-4xl font-light mt-4">{t.title}</h1>

              <p className="text-neutral-400 mt-4 max-w-xl">
                {t.subtitle}
              </p>

              {/* STATS */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                <Stat label={t.samples} value={stats.samples} />
                <Stat label={t.parameters} value={stats.parameters} />
                <Stat label={t.units} value={stats.units} />
              </div>
            </div>

            {/* EXPORT */}
            <div className="border border-neutral-900 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">{t.download}</h2>
              <p className="text-sm text-neutral-400 mt-2">
                {t.exportHint}
              </p>

              <div className="flex flex-col gap-3 mt-6">

                <button
                  onClick={() => exportData("json")}
                  className="bg-green-500 text-black font-semibold py-2 rounded-xl"
                >
                  {exporting === "json" ? "..." : "JSON"}
                </button>

                <button
                  onClick={() => exportData("csv")}
                  className="border border-neutral-800 py-2 rounded-xl hover:border-green-400"
                >
                  CSV
                </button>

                <button
                  onClick={() => exportData("xlsx")}
                  className="border border-neutral-800 py-2 rounded-xl hover:border-green-400"
                >
                  Excel
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ========================= CONNECT HINT ========================= */}
<div className="flex items-center justify-between border border-neutral-900 rounded-2xl px-4 py-3">

  <div className="flex items-center gap-3">
    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />

    <p className="text-sm text-neutral-400">
      API Infrastructure available via Connect
    </p>
  </div>

  <Link
    href="/connect"
    className="text-sm text-green-400 hover:text-green-300 transition"
  >
    Open →
  </Link>

</div>

        {/* ========================= FILTER ========================= */}
        <div className="flex items-center gap-3 border border-neutral-900 rounded-2xl px-4 py-3">
          <Search size={18} className="text-neutral-400" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="bg-transparent w-full outline-none text-white"
          />
        </div>

        {/* ========================= TABLE ========================= */}
        <section className="border border-neutral-900 rounded-3xl overflow-hidden">

          <div className="p-6 border-b border-neutral-900 flex justify-between">
            <h2 className="font-semibold">{t.tableTitle}</h2>
            <span className="text-sm text-neutral-400">
              {loading ? t.loading : `${filtered.length} rows`}
            </span>
          </div>

          {loading ? (
            <div className="p-6 text-neutral-500">{t.loading}</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-neutral-500">
              {t.noData}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-neutral-500 border-b border-neutral-900">
                <tr>
                  <th className="p-4">Sample</th>
                  <th>Project</th>
                  <th>Parameter</th>
                  <th>Value</th>
                  <th>Unit</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-neutral-900 hover:bg-neutral-950"
                  >
                    <td className="p-4">#{row.sample_id}</td>
                    <td>{row.project}</td>
                    <td className="text-green-400">{row.analysis_type}</td>
                    <td className="font-semibold">{row.final_data}</td>
                    <td className="text-neutral-400">{row.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

      </div>
    </div>
  );
}

// =========================
// STAT COMPONENT
// =========================
function Stat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="border border-neutral-900 rounded-2xl p-4">
      <p className="text-xs text-neutral-500 uppercase tracking-[0.3em]">
        {label}
      </p>
      <p className="text-2xl font-light mt-2 text-green-400">
        {value}
      </p>
    </div>
  );
}