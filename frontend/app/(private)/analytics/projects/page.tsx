"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import ProjectsChart from "@/components/analytics/charts/ProjectChart";
import { useLang } from "@/lib/i18n/langContext";
import { ProjectChartText } from "@/lib/i18n/dashboard/dashboard_parts/ProjectChartText";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { lang } = useLang();
  const t = ProjectChartText[lang] ?? ProjectChartText.en;

  useEffect(() => {
    api.get("/analytics/projects/")
      .then((res) => setProjects(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">

      {/* HEADER bleibt hier korrekt */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-white text-lg font-semibold">
            {t.title}
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            {t.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-green-400">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          {t.live}
        </div>
      </div>

      {loading ? (
        <div className="text-neutral-400 text-sm">
          Loading analytics...
        </div>
      ) : (
        <ProjectsChart data={projects} />
      )}
    </div>
  );
}