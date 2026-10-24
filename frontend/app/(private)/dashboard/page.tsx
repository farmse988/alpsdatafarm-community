"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import api from "@/lib/api";
import useMe from "@/lib/useMe";

import ProjectCard from "@/components/dashboard/ProjectCard";

import { dashboardText } from "@/lib/i18n/dashboard/dashboard";
import { useLang } from "@/lib/i18n/langContext";

export default function DashboardPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<any[]>([]);

  const { user, loading } = useMe();
  const { lang, setLang } = useLang();

  const t = dashboardText[lang] ?? dashboardText.en;

  async function loadProjects() {
    try {
      const res = await api.get("/projects/");
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
  if (!loading && !user) {
    router.replace("/login"); 
  }
}, [user, loading, router]);

useEffect(() => {
  if (user) {
    loadProjects();
  }
}, [user]);

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div className="flex items-start justify-between">

        <div>
          <h1 className="text-4xl font-bold text-green-400">
            {loading
              ? "..."
              : `${user?.username}'s  ${t.workspace}`}
          </h1>

          <p className="text-neutral-500 mt-2">
            {t.subtitle}
          </p>
        </div>


      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {/* CREATE */}
        <button
          onClick={() => router.push("/projects/create")}
          className="rounded-2xl border border-dashed border-neutral-700 p-6 text-left hover:border-green-400 transition"
        >
          <div className="text-4xl text-green-400">+</div>

          <h2 className="text-xl font-semibold mt-4">
            {t.create}
          </h2>

          <p className="text-neutral-500 mt-2">
            {t.createDesc}
          </p>
        </button>

        {/* PROJECTS */}
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onDeleted={loadProjects}
            lang={lang}
          />
        ))}

        {/* ANALYTICS */}
        <button
          onClick={() => router.push("/analytics")}
          className="rounded-2xl border border-neutral-800 p-6 text-left hover:border-green-400 transition bg-gradient-to-b from-neutral-950 to-black"
        >
          <div className="text-4xl">📊</div>

          <h2 className="text-xl font-semibold mt-4">
            {t.analytics}
          </h2>

          <p className="text-neutral-500 mt-2">
            {t.analyticsDesc}
          </p>
        </button>

      </div>
    </div>
  );
}