"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { analyticsFallback } from "./fallback";
import { AnalyticsResponse } from "./types";
import { transformExport } from "./transformExport";

export function useAnalytics() {
  const [data, setData] = useState<AnalyticsResponse>(analyticsFallback);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/export/")
      .then((res) => {
        const rawRows = res.data?.data || [];

        const transformed = transformExport(rawRows);

        setData({
            projects_count: res.data?.projects_count ?? 0,
            sites_count: res.data?.sites_count ?? 0,
            samples_count: res.data?.samples_count ?? 0,
            lab_results_count: res.data?.lab_results_count ?? 0,
            raw: res.data,
            ...transformed,
          });
      })
      .catch(() => {
        console.warn("Analytics API failed → using fallback");
        setData(analyticsFallback);
      })
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}