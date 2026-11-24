"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Share2,
  Trash2,
  ShieldCheck,
  FolderOpen,
  Fingerprint,
} from "lucide-react";

import DeleteProjectModal from "@/components/dashboard/DeleteProjectModal";

type Lang = "en" | "de";

type Project = {
  id: number;
  name: string;
  category?: { label?: string };
  data_license?: string;
  is_owner?: boolean;
};

type Props = {
  project: Project;
  onDeleted?: () => void;
  lang?: Lang;
};

const text = {
  en: {
    open: "Open",
    delete: "Delete",
    share: "Share",
    license: "License",
    snapshots: "Snapshots",
    noCategory: "No category",
    deleteTitle: "Delete project",
    deleteWarning:
      "This permanently deletes the project and all associated sites, soil samples, images and lab analyses. This cannot be undone.",
    confirmDelete: 'Type "DELETE" to confirm',
    cancel: "Cancel",
    confirm: "Delete",
    deleteForbidden: "Only the project owner can delete this project.",
    deleteHasSnapshots: "This project has snapshots. Delete the snapshots first, then delete the project.",
    deleteError: "Something went wrong. Please try again.",
  },
  de: {
    open: "Öffnen",
    delete: "Löschen",
    share: "Teilen",
    license: "Lizenz",
    snapshots: "Snapshots",
    noCategory: "Keine Kategorie",
    deleteTitle: "Projekt löschen",
    deleteWarning:
      "Dies löscht das Projekt inkl. aller Standorte, Bodenproben, Bilder und Laboranalysen unwiderruflich.",
    confirmDelete: '"DELETE" eingeben zum Bestätigen',
    cancel: "Abbrechen",
    confirm: "Löschen",
    deleteForbidden: "Nur der Projekt-Owner kann dieses Projekt löschen.",
    deleteHasSnapshots: "Dieses Projekt hat Snapshots. Lösche zuerst die Snapshots und danach das Projekt.",
    deleteError: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
  },
};


const licenseMap: Record<string, { label: string; color: string }> = {
  cc_by: { label: "CC BY", color: "border-green-500 text-green-300" },
  cc_by_sa: { label: "CC BY-SA", color: "border-green-400 text-green-200" },
  cc0: { label: "CC0", color: "border-lime-500 text-lime-300" },
  odc_by: { label: "ODC BY", color: "border-blue-500 text-blue-300" },
  odc_odbl: { label: "ODbL", color: "border-indigo-500 text-indigo-300" },
  proprietary: { label: "PRO", color: "border-red-500 text-red-300" },
};

export default function ProjectCard({
  project,
  onDeleted,
  lang = "en",
}: Props) {
  const router = useRouter();
  const t = text[lang];

  const [hover, setHover] = useState<null | "share" | "license" | "snapshots" | "delete">(null);
  const isOwner = project.is_owner === true;
  const [deleteOpen, setDeleteOpen] = useState(false);

  const license = project.data_license
    ? licenseMap[project.data_license]
    : null;

  return (
    <div
      className="
        relative group
        rounded-2xl border border-neutral-800
        bg-gradient-to-b from-neutral-950 to-black
        p-5 sm:p-6
        hover:border-green-500
        transition
        cursor-pointer
      "
      onClick={() => router.push(`/projects/${project.id}`)}
    >

      {/* HEADER */}
      <div className="flex justify-between items-start gap-3">

        <div className="min-w-0">
          <h2 className="text-white text-lg font-semibold truncate">
            {project.name}
          </h2>

          <p className="text-neutral-500 text-sm mt-1 truncate">
            {project.category?.label ?? t.noCategory}
          </p>
        </div>

        {/* LICENSE BADGE */}
        {license && (
          <div
            className={`
              text-[10px] px-2 py-1 rounded-full
              border bg-black/40
              whitespace-nowrap
              ${license.color}
            `}
          >
            {license.label}
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="flex gap-2 mt-5 items-center">

        {/* OPEN */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/projects/${project.id}`);
          }}
          className="
            flex-1 flex items-center justify-center gap-2
            bg-green-400 text-black
            rounded-xl py-2.5
            font-semibold text-sm
            hover:bg-green-300
            transition
          "
        >
          <FolderOpen size={18} />
          {t.open}
        </button>

        {/* SHARE */}
        {isOwner && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            router.push(`/projects/${project.id}/share`);
          }}
          onMouseEnter={() => setHover("share")}
          onMouseLeave={() => setHover(null)}
          className="
            relative
            w-11 h-11 flex items-center justify-center
            rounded-xl border border-neutral-700
            bg-neutral-900/60
            hover:border-green-400 hover:bg-neutral-800
            transition
          "
        >
          <Share2 size={18} />

          {hover === "share" && (
            <div className="absolute -top-9 bg-black border border-blue-500 text-xs px-2 py-1 rounded-md whitespace-nowrap">
              {t.share}
            </div>
          )}
        </button>
        )}

          {/* LICENSE */}
          {isOwner && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/projects/${project.id}/licenses`);
              }}
              onMouseEnter={() => setHover("license")}
              onMouseLeave={() => setHover(null)}
              className="
                relative
                w-11 h-11 flex items-center justify-center
                rounded-xl border border-neutral-700
                bg-neutral-900/60
                hover:border-blue-400 hover:bg-neutral-800
                transition
              "
            >
              <ShieldCheck size={18} className="text-blue-400" />

              {hover === "license" && (
                <div className="absolute -top-9 bg-black border border-blue-500 text-xs px-2 py-1 rounded-md whitespace-nowrap">
                  {t.license}
                </div>
              )}
            </button>
  )}

      {/* SNAPSHOTS */}
        {isOwner && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/projects/${project.id}/snapshots`);
            }}
            onMouseEnter={() => setHover("snapshots")}
            onMouseLeave={() => setHover(null)}
            className="
              relative
              w-11 h-11 flex items-center justify-center
              rounded-xl border border-neutral-700
              bg-neutral-900/60
              hover:border-green-400 hover:bg-neutral-800
              transition
            "
          >
            <Fingerprint size={18} className="text-green-400" />

            {hover === "snapshots" && (
              <div className="absolute -top-9 bg-black border border-blue-500 text-xs px-2 py-1 rounded-md whitespace-nowrap">
                {t.snapshots}
              </div>
            )}
          </button>
        )}

        {/* DELETE */}
        {isOwner && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDeleteOpen(true);
          }}
          onMouseEnter={() => setHover("delete")}
          onMouseLeave={() => setHover(null)}
          className="
            relative
            w-11 h-11 flex items-center justify-center
            rounded-xl border border-red-900
            bg-neutral-900/60
            hover:border-red-500 hover:bg-red-950/20
            transition
          "
        >
          <Trash2 size={18} className="text-red-400" />

          {hover === "delete" && (
            <div className="absolute -top-9 bg-black border border-blue-500 text-xs px-2 py-1 rounded-md whitespace-nowrap">
              {t.delete}
            </div>
          )}
        </button>
        )}

      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {isOwner && (
      <DeleteProjectModal
        projectId={project.id}
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => onDeleted?.()}
        t={t}
      />
      )}
    </div>
  );
}