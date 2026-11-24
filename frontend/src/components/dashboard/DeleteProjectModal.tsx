"use client";

import { useState } from "react";
import api from "@/lib/api";

interface Props {
  projectId: number;
  open: boolean;
  onClose: () => void;
  onDeleted: () => void;
  t: any;
}

export default function DeleteProjectModal({
  projectId,
  open,
  onClose,
  onDeleted,
  t,
}: Props) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleClose() {
    setValue("");
    setError(null);
    onClose();
  }

  async function handleDelete() {
    if (value !== "DELETE") return;

    try {
      setLoading(true);
      setError(null);

      await api.delete(`/projects/${projectId}/`);

      setValue("");
      onDeleted();
      onClose();
      } catch (err: any) {
      console.error(err);

      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;

      if (status === 403) {
        setError(t.deleteForbidden ?? "Forbidden");
      } else if (status === 404) {
        // Already gone: treat as success and refresh the list
        onDeleted();
        onClose();
        return;
      } else if (status === 409) {
        // Project has snapshots: must be deleted first
        setError(
          t.deleteHasSnapshots ??
            detail ??
            "This project has snapshots. Delete the snapshots first, then delete the project."
        );
      } else {
        setError(t.deleteError ?? "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6"
      onClick={(e) => {
        e.stopPropagation();
        handleClose();
      }}
    >

      <div
        className="w-full max-w-md rounded-2xl border border-red-900 bg-neutral-950 p-6"
        onClick={(e) => e.stopPropagation()}
      >

        <h2 className="text-2xl font-bold text-red-400">
          {t.deleteTitle}
        </h2>

        <p className="text-neutral-400 mt-3">
          {t.deleteWarning}
        </p>

        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t.confirmDelete}
          className="w-full mt-5 bg-black border border-neutral-800 rounded-xl px-4 py-3 outline-none focus:border-red-500"
        />

        {error && (
          <p className="text-red-500 text-sm mt-3">{error}</p>
        )}

        <div className="flex gap-3 mt-6">

          <button
            onClick={handleClose}
            className="flex-1 border border-neutral-700 rounded-xl py-3 hover:bg-neutral-900"
          >
            {t.cancel}
          </button>

          <button
            disabled={value !== "DELETE" || loading}
            onClick={handleDelete}
            className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 rounded-xl py-3 font-semibold"
          >
            {loading ? "..." : t.confirm}
          </button>

        </div>

      </div>

    </div>
  );
}