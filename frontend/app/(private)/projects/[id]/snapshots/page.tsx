"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Fingerprint, Trash2, CheckCircle2, XCircle } from "lucide-react";

import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import api from "@/lib/api";
import { useLang } from "@/lib/i18n/langContext";

const SNAPSHOTS = "/analytics/snapshots/";
const listUrl = (projectId: string) => `${SNAPSHOTS}?project=${projectId}`;
const verifyUrl = (id: string) => `${SNAPSHOTS}${id}/verify/`;
const deleteUrl = (id: string) => `${SNAPSHOTS}${id}/`;

type Snapshot = {
  id: string;
  n_rows: number;
  sha256: string;
  created_at?: string;
};

type VerifyResult = {
  match: boolean;
  snapshot_sha256: string;
  live_sha256: string;
  n_rows_snapshot: number;
  n_rows_live: number;
  stored_payload_intact?: boolean;
};

const text = {
  en: {
    back: "Back to project",
    title: "Snapshots",
    subtitle:
      "Freeze the analytical export of this project and verify it against live data.",
    intro:
      "A snapshot stores a SHA-256 digest of the project-scoped export. Verify compares the live export (and the stored file) with that digest.",
    create: "Create snapshot",
    creating: "Creating…",
    empty: "No snapshots yet. Create one to freeze the current export.",
    rows: "rows",
    verify: "Verify",
    verifying: "Checking…",
    del: "Delete",
    confirmDel: "Delete this snapshot permanently?",
    yes: "Delete",
    no: "Cancel",
    match: "Match — live export is identical to this snapshot.",
    mismatch: "Mismatch — live export differs from this snapshot.",
    rowsSnapshot: "Rows in snapshot",
    rowsLive: "Rows in live export",
    digestSnapshot: "Snapshot digest",
    digestLive: "Live digest",
    loadError: "Snapshots could not be loaded.",
    createError: "Snapshot could not be created.",
    verifyError: "Verification failed.",
    deleteError: "Snapshot could not be deleted.",
  },
  de: {
    back: "Zurück zum Projekt",
    title: "Snapshots",
    subtitle:
      "Analyse-Export dieses Projekts einfrieren und mit den aktuellen Daten prüfen.",
    intro:
      "Ein Snapshot speichert einen SHA-256-Digest des projektbezogenen Exports. Verify vergleicht den aktuellen Export (und die gespeicherte Datei) mit diesem Digest.",
    create: "Snapshot erstellen",
    creating: "Wird erstellt…",
    empty: "Noch keine Snapshots. Erstelle einen, um den aktuellen Export einzufrieren.",
    rows: "Zeilen",
    verify: "Prüfen",
    verifying: "Prüfe…",
    del: "Löschen",
    confirmDel: "Diesen Snapshot endgültig löschen?",
    yes: "Löschen",
    no: "Abbrechen",
    match: "Übereinstimmung — aktueller Export ist identisch mit diesem Snapshot.",
    mismatch: "Abweichung — aktueller Export unterscheidet sich von diesem Snapshot.",
    rowsSnapshot: "Zeilen im Snapshot",
    rowsLive: "Zeilen im aktuellen Export",
    digestSnapshot: "Snapshot-Digest",
    digestLive: "Aktueller Digest",
    loadError: "Snapshots konnten nicht geladen werden.",
    createError: "Snapshot konnte nicht erstellt werden.",
    verifyError: "Prüfung fehlgeschlagen.",
    deleteError: "Snapshot konnte nicht gelöscht werden.",
  },
};

function short(hash: string) {
  return hash ? `${hash.slice(0, 12)}…${hash.slice(-6)}` : "";
}

function fmtDate(iso?: string, lang?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString(lang === "de" ? "de-AT" : "en-GB");
}

function apiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: any } })?.response?.data;
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.error?.message) return String(data.error.message);
  if (data.detail) return String(data.detail);
  if (data.message) return String(data.message);
  if (data.error && typeof data.error === "string") return data.error;
  return fallback;
}

export default function SnapshotsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { lang } = useLang();
  const t = text[(lang as "en" | "de") ?? "en"] ?? text.en;
  const projectId = params.id;

  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, VerifyResult>>({});
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(listUrl(projectId));
      const data = Array.isArray(res.data) ? res.data : res.data?.results ?? [];
      setSnapshots(data);
    } catch (err) {
      console.error(err);
      setError(apiErrorMessage(err, t.loadError));
    } finally {
      setLoading(false);
    }
  }, [projectId, t.loadError]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate() {
    try {
      setCreating(true);
      setError(null);
      await api.post(SNAPSHOTS, { project: Number(projectId) });
      await load();
    } catch (err) {
      console.error(err);
      setError(apiErrorMessage(err, t.createError));
    } finally {
      setCreating(false);
    }
  }

  async function handleVerify(id: string) {
    try {
      setVerifyingId(id);
      setError(null);
      // Backend: POST …/verify/
      const res = await api.post(verifyUrl(id));
      setResults((prev) => ({ ...prev, [id]: res.data }));
    } catch (err) {
      console.error(err);
      setError(apiErrorMessage(err, t.verifyError));
    } finally {
      setVerifyingId(null);
    }
  }

  async function handleDelete(id: string) {
    try {
      setError(null);
      await api.delete(deleteUrl(id));
      setConfirmId(null);
      setResults((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      await load();
    } catch (err) {
      console.error(err);
      setError(apiErrorMessage(err, t.deleteError));
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Header />

      <main className="flex-1 p-6 max-w-5xl mx-auto w-full space-y-8">
        {/* TITLE */}
        <div>
          <button
            onClick={() => router.push(`/projects/${projectId}`)}
            className="flex items-center gap-2 text-sm text-neutral-500 hover:text-green-400 transition mb-4"
          >
            <ArrowLeft size={16} />
            {t.back}
          </button>

          <h1 className="text-2xl font-bold text-green-400 flex items-center gap-2">
            <Fingerprint size={24} />
            {t.title}
          </h1>
          <p className="text-neutral-500 text-sm mt-1">{t.subtitle}</p>
          <p className="text-neutral-600 text-sm mt-2 max-w-2xl">{t.intro}</p>
        </div>

        {/* CREATE */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleCreate}
            disabled={creating}
            className="bg-green-400 text-black px-4 py-2 rounded-md font-semibold text-sm hover:bg-green-300 disabled:opacity-40 transition"
          >
            {creating ? t.creating : t.create}
          </button>
        </div>

        {error && (
          <div className="border border-red-900 bg-red-950/20 rounded-xl px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* LIST */}
        {loading ? (
          <p className="text-neutral-500 text-sm">…</p>
        ) : snapshots.length === 0 ? (
          <div className="border border-dashed border-neutral-800 rounded-xl p-6 text-neutral-500 text-sm">
            {t.empty}
          </div>
        ) : (
          <div className="space-y-4">
            {snapshots.map((snap) => {
              const r = results[snap.id];

              return (
                <div
                  key={snap.id}
                  className="border border-neutral-800 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="font-mono text-sm text-white"
                        title={snap.sha256}
                      >
                        {short(snap.sha256)}
                      </p>
                      <p className="text-neutral-500 text-sm mt-1">
                        {snap.n_rows} {t.rows}
                        {snap.created_at
                          ? ` · ${fmtDate(snap.created_at, lang)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVerify(snap.id)}
                        disabled={verifyingId === snap.id}
                        className="border border-neutral-700 px-4 py-2 rounded-md text-sm hover:border-green-400 disabled:opacity-40 transition"
                      >
                        {verifyingId === snap.id ? t.verifying : t.verify}
                      </button>

                      <button
                        onClick={() => setConfirmId(snap.id)}
                        aria-label={t.del}
                        className="w-10 h-10 flex items-center justify-center rounded-md border border-red-900 hover:border-red-500 hover:bg-red-950/20 transition"
                      >
                        <Trash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  </div>

                  {confirmId === snap.id && (
                    <div className="flex flex-wrap items-center gap-3 border border-red-900 bg-red-950/20 rounded-xl p-3">
                      <span className="text-sm text-red-300 flex-1">
                        {t.confirmDel}
                      </span>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="border border-neutral-700 px-3 py-1.5 rounded-md text-sm hover:bg-neutral-900"
                      >
                        {t.no}
                      </button>
                      <button
                        onClick={() => handleDelete(snap.id)}
                        className="bg-red-600 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-red-500"
                      >
                        {t.yes}
                      </button>
                    </div>
                  )}

                  {r && (
                    <div
                      className={`border rounded-xl p-4 text-sm space-y-3 ${
                        r.match
                          ? "border-green-400/50 bg-green-950/10"
                          : "border-red-500/50 bg-red-950/10"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {r.match ? (
                          <CheckCircle2 size={18} className="text-green-400" />
                        ) : (
                          <XCircle size={18} className="text-red-400" />
                        )}
                        <span
                          className={
                            r.match ? "text-green-400" : "text-red-400"
                          }
                        >
                          {r.match ? t.match : t.mismatch}
                        </span>
                      </div>

                      <div className="border border-neutral-800 rounded-xl p-4 space-y-2 text-neutral-400">
                        <p>
                          {t.rowsSnapshot}:{" "}
                          <span className="text-white">{r.n_rows_snapshot}</span>
                        </p>
                        <p>
                          {t.rowsLive}:{" "}
                          <span className="text-white">{r.n_rows_live}</span>
                        </p>
                        <p className="break-all">
                          {t.digestSnapshot}:{" "}
                          <span className="font-mono text-xs text-white">
                            {r.snapshot_sha256}
                          </span>
                        </p>
                        <p className="break-all">
                          {t.digestLive}:{" "}
                          <span className="font-mono text-xs text-white">
                            {r.live_sha256}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}