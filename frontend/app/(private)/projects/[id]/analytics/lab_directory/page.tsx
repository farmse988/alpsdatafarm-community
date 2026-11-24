"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { useLang } from "@/lib/i18n/langContext";

type AnalysisType = {
  id: number;
  name?: string;
  method?: string;
  unit?: string;
};

type Sample = {
  id: number;
  site?: number | { id: number; name?: string };
  site_name?: string;
};

type LabAnalysis = {
  id: number;
  field_soil_sample?: number | { id: number };
  field_soil_sample_id?: number;
  analysis_type?: number | { id: number; name?: string; method?: string; unit?: string };
  analysis_type_id?: number;
  final_data?: number | string | null;
  raw_data?: number | string | null;
  date?: string;
  comment?: string;
};

type EditForm = {
  field_soil_sample: number | null;
  analysis_type: number | null;
  final_data: string;
  raw_data: string;
  date: string;
  comment: string;
};

const text = {
  en: {
    title: "Lab analyses",
    subtitle: "Project laboratory results — filter and edit.",
    filterLabel: "Filter by analysis type",
    filterAll: "All analyses",
    edit: "Edit",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving…",
    empty: "No lab analyses.",
    sample: "Sample",
    type: "Type",
    value: "Value",
    date: "Date",
    editTitle: "Edit analysis",
    errRequired: "Sample and analysis type are required.",
    errSave: "Save failed.",
    exportPro: "QR code PDF export is available in AlpsDataFarm Pro.",
    learnMore: "Learn more →",
  },
  de: {
    title: "Laboranalysen",
    subtitle: "Laborergebnisse des Projekts — filtern und bearbeiten.",
    filterLabel: "Nach Analysetyp filtern",
    filterAll: "Alle Analysen",
    edit: "Bearbeiten",
    cancel: "Abbrechen",
    save: "Speichern",
    saving: "Speichern…",
    empty: "Keine Laboranalysen.",
    sample: "Probe",
    type: "Typ",
    value: "Wert",
    date: "Datum",
    editTitle: "Analyse bearbeiten",
    errRequired: "Probe und Analysetyp sind erforderlich.",
    errSave: "Speichern fehlgeschlagen.",
    exportPro: "QR-Code PDF Export ist in AlpsDataFarm Pro verfügbar.",
    learnMore: "Mehr erfahren →",
  },
} as const;

function sampleIdOf(a: LabAnalysis): number | null {
  if (typeof a.field_soil_sample === "object" && a.field_soil_sample)
    return a.field_soil_sample.id;
  if (typeof a.field_soil_sample === "number") return a.field_soil_sample;
  if (typeof a.field_soil_sample_id === "number") return a.field_soil_sample_id;
  return null;
}

function typeIdOf(a: LabAnalysis): number | null {
  if (typeof a.analysis_type === "object" && a.analysis_type)
    return a.analysis_type.id;
  if (typeof a.analysis_type === "number") return a.analysis_type;
  if (typeof a.analysis_type_id === "number") return a.analysis_type_id;
  return null;
}

function typeNameOf(a: LabAnalysis, types: AnalysisType[]): string {
  if (typeof a.analysis_type === "object" && a.analysis_type?.name)
    return a.analysis_type.name;
  const id = typeIdOf(a);
  return types.find((t) => t.id === id)?.name ?? "—";
}

function typeUnitOf(a: LabAnalysis, types: AnalysisType[]): string {
  if (typeof a.analysis_type === "object" && a.analysis_type?.unit)
    return a.analysis_type.unit ?? "";
  const id = typeIdOf(a);
  return types.find((t) => t.id === id)?.unit ?? "";
}

export default function LabDirectoryPage() {
  const { id: projectId } = useParams();
  const { lang } = useLang();
  const t = text[(lang as "en" | "de") ?? "en"] ?? text.en;

  const [analyses, setAnalyses] = useState<LabAnalysis[]>([]);
  const [filtered, setFiltered] = useState<LabAnalysis[]>([]);
  const [types, setTypes] = useState<AnalysisType[]>([]);
  const [samples, setSamples] = useState<Sample[]>([]);
  const [filterType, setFilterType] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const unwrap = (data: unknown) =>
    Array.isArray(data) ? data : (data as any)?.results ?? [];

  const loadAnalyses = () => {
    if (!projectId) return;
    api
      .get("/lab/analyses/", { params: { project: projectId } })
      .then((res) => {
        const data = unwrap(res.data);
        setAnalyses(data);
        setFiltered(data);
      })
      .catch(() => {
        api
          .get("/lab-analyses/", { params: { project: projectId } })
          .then((res) => {
            const data = unwrap(res.data);
            setAnalyses(data);
            setFiltered(data);
          })
          .catch(console.error);
      });
  };

  useEffect(() => {
    api
      .get("/lab/types/")
      .then((res) => setTypes(unwrap(res.data)))
      .catch(() => {
        api
          .get("/lab-types/")
          .then((res) => setTypes(unwrap(res.data)))
          .catch(console.error);
      });

    api
      .get("/sampling/samples/", { params: { project: projectId } })
      .then((res) => setSamples(unwrap(res.data)))
      .catch(() => {
        api
          .get("/samples/", { params: { project: projectId } })
          .then((res) => setSamples(unwrap(res.data)))
          .catch(console.error);
      });
  }, [projectId]);

  useEffect(() => {
    loadAnalyses();
  }, [projectId]);

  useEffect(() => {
    if (!filterType) {
      setFiltered(analyses);
      return;
    }
    setFiltered(
      analyses.filter((a) => String(typeIdOf(a)) === String(filterType))
    );
  }, [filterType, analyses]);

  const openEdit = (a: LabAnalysis) => {
    setError(null);
    setEditId(a.id);
    setEditForm({
      field_soil_sample: sampleIdOf(a),
      analysis_type: typeIdOf(a),
      final_data: a.final_data != null ? String(a.final_data) : "",
      raw_data: a.raw_data != null ? String(a.raw_data) : "",
      date: a.date ? String(a.date).slice(0, 10) : "",
      comment: a.comment ?? "",
    });
  };

  const closeEdit = () => {
    setEditId(null);
    setEditForm(null);
    setError(null);
  };

  const saveEdit = async () => {
    if (!editId || !editForm) return;
    if (!editForm.field_soil_sample || !editForm.analysis_type) {
      setError(t.errRequired);
      return;
    }

    const body = {
      field_soil_sample: editForm.field_soil_sample,
      analysis_type: editForm.analysis_type,
      final_data:
        editForm.final_data === "" ? null : Number(editForm.final_data),
      raw_data: editForm.raw_data === "" ? null : Number(editForm.raw_data),
      date: editForm.date || null,
      comment: editForm.comment || "",
    };

    setSaving(true);
    setError(null);
    try {
      try {
        await api.patch(`/lab/analyses/${editId}/`, body);
      } catch {
        await api.patch(`/lab-analyses/${editId}/`, body);
      }
      closeEdit();
      loadAnalyses();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.detail ||
        t.errSave;
      setError(String(msg));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-green-400">{t.title}</h1>
          <p className="text-neutral-500 text-sm mt-1">{t.subtitle}</p>
        </div>

        {/* FILTER */}
        <div className="border border-neutral-800 rounded-xl p-4 space-y-2">
          <p className="text-sm text-neutral-400">{t.filterLabel}</p>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full p-3 bg-black border border-neutral-800 rounded-md"
          >
            <option value="">{t.filterAll}</option>
            {types.map((ty) => (
              <option key={ty.id} value={ty.id}>
                {ty.name}
                {ty.unit ? ` (${ty.unit})` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* EDIT PANEL */}
        {editId && editForm && (
          <div className="border border-green-400/40 bg-green-950/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-green-400 font-semibold">
                {t.editTitle} #{editId}
              </h2>
              <button
                type="button"
                onClick={closeEdit}
                className="text-sm text-neutral-400 hover:text-white"
              >
                {t.cancel}
              </button>
            </div>

            <select
              value={editForm.field_soil_sample ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  field_soil_sample: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">{t.sample}</option>
              {samples.map((s) => (
                <option key={s.id} value={s.id}>
                  #{s.id}
                  {s.site_name ? ` · ${s.site_name}` : ""}
                </option>
              ))}
            </select>

            <select
              value={editForm.analysis_type ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  analysis_type: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">{t.type}</option>
              {types.map((ty) => (
                <option key={ty.id} value={ty.id}>
                  {ty.name}
                  {ty.unit ? ` (${ty.unit})` : ""}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={editForm.final_data}
                onChange={(e) =>
                  setEditForm({ ...editForm, final_data: e.target.value })
                }
                placeholder={t.value}
                className="w-full p-3 bg-black border border-neutral-800 rounded-md font-mono text-sm"
              />
              <input
                value={editForm.raw_data}
                onChange={(e) =>
                  setEditForm({ ...editForm, raw_data: e.target.value })
                }
                placeholder="raw_data"
                className="w-full p-3 bg-black border border-neutral-800 rounded-md font-mono text-sm"
              />
            </div>

            <input
              type="date"
              value={editForm.date}
              onChange={(e) =>
                setEditForm({ ...editForm, date: e.target.value })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            />

            <textarea
              value={editForm.comment}
              onChange={(e) =>
                setEditForm({ ...editForm, comment: e.target.value })
              }
              placeholder={lang === "de" ? "Kommentar" : "Comment"}
              rows={2}
              className="w-full p-3 bg-black border border-neutral-800 rounded-md resize-y"
            />

            {error && <p className="text-sm text-red-400">{error}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeEdit}
                className="text-neutral-400 px-4 py-2"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={saving}
                className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
              >
                {saving ? t.saving : t.save}
              </button>
            </div>
          </div>
        )}

        {/* GRID */}
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((a) => {
            const isEditing = editId === a.id;
            const unit = typeUnitOf(a, types);
            return (
              <div
                key={a.id}
                className={`border rounded-xl p-5 transition ${
                  isEditing
                    ? "border-green-400 bg-green-950/20"
                    : "border-neutral-800 hover:border-green-400"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-bold text-white">
                      {typeNameOf(a, types)}
                    </h2>
                    <p className="text-sm text-green-400 mt-1 font-mono">
                      {a.final_data != null ? String(a.final_data) : "—"}
                      {unit ? ` ${unit}` : ""}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {t.sample} #{sampleIdOf(a) ?? "—"}
                    </p>
                    {a.date && (
                      <p className="text-xs text-neutral-600 mt-1">
                        {t.date}: {String(a.date).slice(0, 10)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="text-sm text-neutral-400 hover:text-green-400 transition shrink-0"
                  >
                    {t.edit}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="text-neutral-500 text-sm">{t.empty}</p>
        )}

        {/* EXPORT */}
        <div className="border border-neutral-800 p-6 rounded-xl bg-neutral-950">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-2">
            Export
          </p>
          <p className="text-sm text-neutral-400 mb-3">
            {t.exportPro}
          </p>
          <a
            href="https://alpsdatafarm.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm text-green-400 hover:text-green-300 transition"
          >
            {t.learnMore}
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}