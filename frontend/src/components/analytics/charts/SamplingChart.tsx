"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { useLang } from "@/lib/i18n/langContext";
import { SamplingChartText } from "@/lib/i18n/dashboard/dashboard_parts/SamplingChartText";

export default function SamplingChart({ data }: any) {
  const { lang } = useLang();
  const t = SamplingChartText[lang] ?? SamplingChartText.en;

  return (
    <div className="
      relative overflow-hidden
      rounded-3xl
      border border-white/10
      bg-white/[0.03]
      backdrop-blur-2xl
      p-6 md:p-8
      shadow-[0_0_80px_rgba(0,0,0,0.6)]
    ">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">

        <div>
          
        </div>

        <div className="flex items-center gap-2 text-xs text-green-400">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          {t.live}
        </div>

      </div>

      {/* EMPTY */}
      {!data?.length ? (
        <div className="text-neutral-500 text-sm py-20 text-center">
          {t.empty}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data}>

            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />

            <XAxis
              dataKey="date"
              stroke="#666"
              tick={{ fill: "#888", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              stroke="#666"
              tick={{ fill: "#888", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                background: "rgba(10,10,10,0.85)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "14px",
                fontSize: "12px",
                color: "#fff",
                backdropFilter: "blur(12px)",
              }}
            />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6 }}
            />

          </LineChart>
        </ResponsiveContainer>
      )}

      {/* INSIGHT */}
      <div className="mt-4 text-xs text-green-400/80 border-t border-white/10 pt-3">
        {t.insight}
      </div>

    </div>
  );
}