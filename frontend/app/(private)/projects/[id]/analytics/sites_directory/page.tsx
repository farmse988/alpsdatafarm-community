"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";
import { useLang } from "@/lib/i18n/langContext";
import { sitesDirectoryText } from "@/lib/i18n/project/sitesDirectory";

type Site = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  project?: number | string;
  farming_system?: { id: number; name: string } | null;
  farming_system_id?: number | null;
};

type FarmingSystem = {
  id: number;
  name: string;
};

type EditForm = {
  name: string;
  lat: string;
  lng: string;
  farming_system_id: number | null;
};

export default function SitesDirectoryPage() {
  const { id: projectId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { lang } = useLang();
  const t = sitesDirectoryText[lang];

  const highlightId = searchParams.get("highlight");

  const [sites, setSites] = useState<Site[]>([]);
  const [filtered, setFiltered] = useState<Site[]>([]);
  const [systems, setSystems] = useState<FarmingSystem[]>([]);
  const [filter, setFilter] = useState("");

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
          (site: Site) =>
            String(site.project) === String(projectId) ||
            // If the API provides project as an object or name, also check project_id.
            String((site as any).project_id) === String(projectId)
        );
        setSites(projectSites);
        setFiltered(projectSites);
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadSites();
  }, [projectId]);

  useEffect(() => {
    api
      .get("/farming-systems/")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
        setSystems(data);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!filter) {
      setFiltered(sites);
      return;
    }
    setFiltered(
      sites.filter((s) => s.farming_system?.name === filter)
    );
  }, [filter, sites]);

  const openEdit = (site: Site) => {
    setError(null);
    setEditId(site.id);
    setEditForm({
      name: site.name ?? "",
      lat: site.lat != null ? String(site.lat) : "",
      lng: site.lng != null ? String(site.lng) : "",
      farming_system_id:
        site.farming_system?.id ??
        site.farming_system_id ??
        null,
    });
  };

  const closeEdit = () => {
    setEditId(null);
    setEditForm(null);
    setError(null);
  };

  const saveEdit = async () => {
    if (!editId || !editForm) return;

    const lat = Number(editForm.lat);
    const lng = Number(editForm.lng);
    if (!editForm.name.trim()) {
      setError(lang === "de" ? "Name ist erforderlich." : "Name is required.");
      return;
    }
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setError(
        lang === "de"
          ? "Koordinaten müssen Zahlen sein."
          : "Coordinates must be numbers."
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await api.patch(`/sites/${editId}/`, {
        name: editForm.name.trim(),
        lat,
        lng,
        farming_system_id: editForm.farming_system_id,
      });
      closeEdit();
      loadSites();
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

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-5xl mx-auto w-full space-y-8">
        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-green-400">{t.title}</h1>
          <p className="text-neutral-500 text-sm mt-1">{t.subtitle}</p>
        </div>

        {/* FILTER */}
        <div className="border border-neutral-800 rounded-xl p-4">
          <p className="text-sm text-neutral-400 mb-2">{t.filterLabel}</p>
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

        {/* EDIT PANEL */}
        {editId && editForm && (
          <div className="border border-green-400/40 bg-green-950/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-green-400 font-semibold">
                {lang === "de" ? "Standort bearbeiten" : "Edit site"}
              </h2>
              <button
                type="button"
                onClick={closeEdit}
                className="text-sm text-neutral-400 hover:text-white"
              >
                {lang === "de" ? "Abbrechen" : "Cancel"}
              </button>
            </div>

            <input
              value={editForm.name}
              onChange={(e) =>
                setEditForm({ ...editForm, name: e.target.value })
              }
              placeholder={lang === "de" ? "Name" : "Name"}
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={editForm.lat}
                onChange={(e) =>
                  setEditForm({ ...editForm, lat: e.target.value })
                }
                placeholder="lat"
                className="w-full p-3 bg-black border border-neutral-800 rounded-md font-mono text-sm"
              />
              <input
                value={editForm.lng}
                onChange={(e) =>
                  setEditForm({ ...editForm, lng: e.target.value })
                }
                placeholder="lng"
                className="w-full p-3 bg-black border border-neutral-800 rounded-md font-mono text-sm"
              />
            </div>

            <select
              value={editForm.farming_system_id ?? ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  farming_system_id: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
              className="w-full p-3 bg-black border border-neutral-800 rounded-md"
            >
              <option value="">
                {lang === "de" ? "Bewirtschaftungssystem" : "Farming system"}
              </option>
              {systems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {error && (
              <p className="text-sm text-red-400">{error}</p>
            )}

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((site) => {
            const isHighlighted = String(highlightId) === String(site.id);
            const isEditing = editId === site.id;

            return (
              <div
                key={site.id}
                className={`
                  text-left border rounded-xl p-5 transition
                  ${
                    isEditing
                      ? "border-green-400 bg-green-950/20"
                      : isHighlighted
                        ? "border-green-400 bg-green-950/20"
                        : "border-neutral-800 hover:border-green-400"
                  }
                `}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-white font-semibold text-lg truncate">
                      {site.name}
                    </h2>
                    <p className="text-neutral-500 text-sm mt-1">
                      {site.farming_system?.name || t.farmingSystemNone}
                    </p>
                    <p className="text-xs text-neutral-600 mt-3 font-mono">
                      {site.lat}, {site.lng}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEdit(site)}
                    className="shrink-0 text-sm text-neutral-400 hover:text-green-400 transition"
                  >
                    {lang === "de" ? "Bearbeiten" : "Edit"}
                  </button>
                </div>

                <div className="mt-3 flex gap-2 text-xs flex-wrap">
                  <span className="px-2 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-400">
                    🌍 {t.siteTag}
                  </span>
                  {site.farming_system?.name && (
                    <span className="px-2 py-1 rounded-md bg-neutral-900 border border-neutral-800 text-green-400">
                      {site.farming_system.name}
                    </span>
                  )}
                  {isHighlighted && (
                    <span className="text-xs text-green-400 self-center">
                      {t.qr}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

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