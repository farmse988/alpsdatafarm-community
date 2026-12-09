"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/lib/api";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

import { useLang } from "@/lib/i18n/langContext";
import { samplesText } from "@/lib/i18n/project/samplesDirectory";

type Site = {
  id: number;
  name?: string;
  project?: number | string;
};

type Depth = {
  id: number;
  label?: string;
  upper_boundary?: number;
  lower_boundary?: number;
};

type SampleType = {
  id: number;
  name?: string;
};

type Sample = {
  id: number;
  site: number | { id: number; name?: string };
  soil_sample_type?: number | { id: number; name?: string };
  soil_sample_type_name?: string;
  site_name?: string;
  depth?: number | { id: number; label?: string };
  depth_label?: string;
  sampling_date?: string;
  lab_id?: number | string | null;
  comment?: string;
};

type EditForm = {
  site: number | null;
  soil_sample_type: number | null;
  depth: number | null;
  sampling_date: string;
  lab_id: string;
  comment: string;
};

function siteIdOf(s: Sample): number | null {
  if (typeof s.site === "object" && s.site) return s.site.id;
  if (typeof s.site === "number") return s.site;
  return null;
}

function typeIdOf(s: Sample): number | null {
  if (typeof s.soil_sample_type === "object" && s.soil_sample_type)
    return s.soil_sample_type.id;
  if (typeof s.soil_sample_type === "number") return s.soil_sample_type;
  return null;
}

function depthIdOf(s: Sample): number | null {
  if (typeof s.depth === "object" && s.depth) return s.depth.id;
  if (typeof s.depth === "number") return s.depth;
  return null;
}

export default function SampleDirectoryPage() {
  const { id: projectId } = useParams();
  const { lang } = useLang();
  const t = samplesText[lang];

  const [samples, setSamples] = useState<Sample[]>([]);
  const [filtered, setFiltered] = useState<Sample[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [depths, setDepths] = useState<Depth[]>([]);
  const [types, setTypes] = useState<SampleType[]>([]);
  const [filterSite, setFilterSite] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSites = () => {
    api
      .get("/sites/")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        const projectSites = data.filter(
          (s: Site) =>
            String(s.project) === String(projectId) ||
            String((s as any).project_id) === String(projectId)
        );
        setSites(projectSites.length ? projectSites : data);
      })
      .catch(console.error);
  };

  const loadSamples = () => {
    if (!projectId) return;
    // Backend: /api/v1/sampling/samples/  (dein api base enthält /api/v1)
    api
      .get("/sampling/samples/", { params: { project: projectId } })
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        setSamples(data);
        setFiltered(data);
      })
      .catch(() => {
        // Fallback for routes mounted without the /sampling prefix.
        api
          .get("/samples/", { params: { project: projectId } })
          .then((res) => {
            const data = Array.isArray(res.data)
              ? res.data
              : res.data?.results ?? [];
            setSamples(data);
            setFiltered(data);
          })
          .catch(console.error);
      });
  };

  useEffect(() => {
    loadSites();
    api
      .get("/sampling/depths/")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        setDepths(data);
      })
      .catch(() => {
        api
          .get("/depths/")
          .then((res) => {
            const data = Array.isArray(res.data)
              ? res.data
              : res.data?.results ?? [];
            setDepths(data);
          })
          .catch(console.error);
      });
    api
      .get("/sampling/sample-types/")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        setTypes(data);
      })
      .catch(() => {
        api
          .get("/sample-types/")
          .then((res) => {
            const data = Array.isArray(res.data)
              ? res.data
              : res.data?.results ?? [];
            setTypes(data);
          })
          .catch(console.error);
      });
  }, [projectId]);

  useEffect(() => {
    loadSamples();
  }, [projectId]);

  useEffect(() => {
    if (!filterSite) {
      setFiltered(samples);
      return;
    }
    setFiltered(
      samples.filter((s) => String(siteIdOf(s)) === String(filterSite))
    );
  }, [filterSite, samples]);

  const openEdit = (s: Sample) => {
    setError(null);
    setEditId(s.id);
    setEditForm({
      site: siteIdOf(s),
      soil_sample_type: typeIdOf(s),
      depth: depthIdOf(s),
      sampling_date: s.sampling_date
        ? String(s.sampling_date).slice(0, 10)
        : "",
      lab_id: s.lab_id != null ? String(s.lab_id) : "",
      comment: s.comment ?? "",
    });
  };

  const closeEdit = () => {
    setEditId(null);
    setEditForm(null);
    setError(null);
  };

  const saveEdit = async () => {
    if (!editId || !editForm) return;
    if (!editForm.site || !editForm.soil_sample_type || !editForm.depth) {
      setError(
        lang === "de"
          ? "Standort, Probentyp und Tiefe sind erforderlich."
          : "Site, sample type and depth are required."
      );
      return;
    }

    setSaving(true);
    setError(null);
    const body = {
      site: editForm.site,
      soil_sample_type: editForm.soil_sample_type,
      depth: editForm.depth,
      sampling_date: editForm.sampling_date || null,
      lab_id: editForm.lab_id ? Number(editForm.lab_id) : null,
      comment: editForm.comment || "",
    };

    try {
      try {
        await api.patch(`/sampling/samples/${editId}/`, body);
      } catch {
        await api.patch(`/samples/${editId}/`, body);
      }
      closeEdit();
      loadSamples();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.response?.data?.detail ||
        (lang === "de" ? "Speichern fehlgeschlagen." : "Save failed.");
      setError(String(msg));
    } finally {
      setSaving(false);
    }
  };

  const labelForSite = (s: Sample) => {
    if (s.site_name) return s.site_name;
    if (typeof s.site === "object" && s.site?.name) return s.site.name;
    const id = siteIdOf(s);
    return sites.find((x) => x.id === id)?.name ?? `Site #${id ?? "?"}`;
  };

  const labelForType = (s: Sample) => {
    if (s.soil_sample_type_name) return s.soil_sample_type_name;
    if (typeof s.soil_sample_type === "object" && s.soil_sample_type?.name)
      return s.soil_sample_type.name;
    const id = typeIdOf(s);
    return types.find((x) => x.id === id)?.name ?? "—";
  };

  const labelForDepth = (s: Sample) => {
    if (s.depth_label) return s.depth_label;
    if (typeof s.depth === "object" && s.depth?.label) return s.depth.label;
    const id = depthIdOf(s);
    return depths.find((x) => x.id === id)?.label ?? "—";
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-green-400">{t.title}</h1>
          <p className="text-neutral-500 text-sm mt-1">
            {lang === "de"
              ? "Feldproben des Projekts — filtern und bearbeiten."
              : "Project field samples — filter and edit."}
          </p>
        </div>

        {/* FILTER */}
        <div className="border border-neutral-800 rounded-xl p-4 space-y-2">
          <p className="text-sm text-neutral-400">{t.filterLabel}</p>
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

        {/* EDIT PANEL */}
        {editId && editForm && (
          <div className="border border-green-400/40 bg-green-950/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-green-400 font-semibold">
                {lang === "de" ? `Probe #${editId} bearbeiten` : `Edit sample #${editId}`}
              </h2>
              <button
                type="button"
                onClick={closeEdit}
                className="text-sm text-neutral-400 hover:text-white"
              >
                {lang === "de" ? "Abbrechen" : "Cancel"}
              </button>
            </div>

            <select
              value={editForm.site ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  site: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">
                {lang === "de" ? "Standort" : "Site"}
              </option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={editForm.soil_sample_type ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  soil_sample_type: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">
                {lang === "de" ? "Probentyp" : "Sample type"}
              </option>
              {types.map((ty) => (
                <option key={ty.id} value={ty.id}>
                  {ty.name}
                </option>
              ))}
            </select>

            <select
              value={editForm.depth ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  depth: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">
                {lang === "de" ? "Tiefe" : "Depth"}
              </option>
              {depths.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label ??
                    `${d.upper_boundary ?? ""}-${d.lower_boundary ?? ""} cm`}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={editForm.sampling_date}
              onChange={(e) =>
                setEditForm({ ...editForm, sampling_date: e.target.value })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            />

            <input
              value={editForm.lab_id}
              onChange={(e) =>
                setEditForm({ ...editForm, lab_id: e.target.value })
              }
              placeholder="lab_id"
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
                {lang === "de" ? "Abbrechen" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={saving}
                className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
              >
                {saving
                  ? lang === "de"
                    ? "Speichern…"
                    : "Saving…"
                  : lang === "de"
                    ? "Speichern"
                    : "Save"}
              </button>
            </div>
          </div>
        )}

        {/* GRID */}
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((s) => {
            const isEditing = editId === s.id;
            return (
              <div
                key={s.id}
                className={`border rounded-xl p-5 transition ${
                  isEditing
                    ? "border-green-400 bg-green-950/20"
                    : "border-neutral-800 hover:border-green-400"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold">
                      {t.sample} #{s.id}
                    </h2>
                    <p className="text-sm text-green-400 mt-1">
                      {labelForType(s)}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {labelForSite(s)}
                    </p>
                    <p className="text-xs text-neutral-400 mt-1">
                      {t.depth}: {labelForDepth(s)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="text-sm text-neutral-400 hover:text-green-400 transition shrink-0"
                  >
                    {lang === "de" ? "Bearbeiten" : "Edit"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <p className="text-neutral-500 text-sm">
            {lang === "de" ? "Keine Proben." : "No samples."}
          </p>
        )}

        {/* EXPORT */}
        <div className="border border-neutral-800 p-6 rounded-xl bg-neutral-950">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500 mb-2">
            Export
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
      </main>

      <Footer />
    </div>
  );
}