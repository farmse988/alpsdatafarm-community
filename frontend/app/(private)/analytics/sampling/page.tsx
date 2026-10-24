"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

import SamplingChart from "@/components/analytics/charts/SamplingChart";

import { useLang } from "@/lib/i18n/langContext";
import { SamplingChartText } from "@/lib/i18n/dashboard/dashboard_parts/SamplingChartText";


export default function SamplingPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

    const { lang } = useLang();
    const t = SamplingChartText[lang] ?? SamplingChartText.en;
  

  useEffect(() => {
    api.get("/analytics/sampling/")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-neutral-500 text-sm">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 className="text-white text-lg font-semibold">
            {t.title}
          </h2>

          <p className="text-neutral-500 text-xs mt-1">
            {t.subtitle}
          </p>
      </div>

      <SamplingChart data={data?.samples_over_time ?? []} />
    </div>
  );
}