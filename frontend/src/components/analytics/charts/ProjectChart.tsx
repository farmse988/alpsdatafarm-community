"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";

import { useLang } from "@/lib/i18n/langContext";
import { ProjectChartText } from "@/lib/i18n/dashboard/dashboard_parts/ProjectChartText";
import { useRouter } from "next/navigation";

export default function ProjectsChart({ data }: any) {
  const { lang } = useLang();
  const t = ProjectChartText[lang] ?? ProjectChartText.en;

  const router = useRouter();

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


      {/* EMPTY */}
      {!data?.length ? (
        <div className="text-neutral-500 text-sm py-20 text-center">
          {t.empty}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={data}>

            <CartesianGrid
              stroke="rgba(255,255,255,0.06)"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              stroke="#666"
              tick={{ fill: "#888", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              dataKey="samples"
              stroke="#666"
              tick={{ fill: "#888", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;

                const d = payload[0].payload;

                return (
                  <div className="
                    bg-black/80 backdrop-blur-xl
                    border border-white/10
                    rounded-xl p-3 text-xs
                    text-white shadow-xl
                  ">
                    <p className="font-semibold">{d.name}</p>

                    <p className="text-green-400 mt-1">
                      {d.samples} {t.samples}
                    </p>

                    <p className="text-neutral-400 mt-1">
                      {d.is_owner ? t.owner : t.shared}
                    </p>
                  </div>
                );
              }}
            />

            <Bar
              dataKey="samples"
              radius={[10, 10, 0, 0]}
              barSize={30}
              onClick={(entry: any) => {
                const id = entry?.payload?.id;
                if (id) {
                  router.push(`/projects/${id}`);
                }
              }}
            >
              {data.map((entry: any, index: number) => (
                <Cell
                  key={index}
                  fill={entry.is_owner ? "#22c55e" : "#60a5fa"}
                  cursor="pointer"
                />
              ))}
            </Bar>

          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}