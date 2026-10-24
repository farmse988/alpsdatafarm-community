"use client";

import { useEffect } from "react";
import { useAnalytics } from "@/lib/analytics_global/useAnalytics";

import ChartsSection from "@/components/analytics/charts/BaseChart";
import MapView from "@/components/analytics/map/MapView";
import ProjectList from "@/components/analytics/ProjectList";

export default function AnalyticsPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const { data, loading } = useAnalytics();

  return (
    <div className="space-y-6 md:space-y-8">
      {loading ? (
        <div className="h-64 text-neutral-500">Loading analytics...</div>
      ) : (
        <ChartsSection data={data} />
      )}

      <MapView />

      {loading ? (
        <div className="h-40 text-neutral-500">Loading projects...</div>
      ) : (
        <ProjectList data={data} />
      )}
    </div>
  );
}