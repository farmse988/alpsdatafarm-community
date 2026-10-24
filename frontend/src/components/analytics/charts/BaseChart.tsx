"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { BaseChartText } from "@/lib/i18n/dashboard/dashboard_parts/BaseChart";

import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  Line,
} from "recharts";

import {
  FolderKanban,
  Activity,
  MapPinned,
  FlaskConical,
  ArrowUpRight,
} from "lucide-react";

export default function ChartsSection({ data }: any) {
  const router = useRouter();

  const { lang } = useLang();

  const t =
    BaseChartText[lang as keyof typeof BaseChartText] ??
    BaseChartText.en;

  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    api
      .get("/analytics/summary/")
      .then((res) => setSummary(res.data))
      .catch((err) => {
        console.error("summary error", err);
      });
  }, []);

  if (!data || !summary) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

      <OverviewCard
        title={t.projects}
        desc={t.projects_desc}
        value={summary.projects_count}
        data={data.projects_trend}
        icon={<FolderKanban size={18} />}
        accent="from-blue-500/20 to-cyan-500/10"
        footer={t.open}
        interval={t.interval}
        realtime={t.realtime}
        onClick={() => router.push("/analytics/projects")}
        lang={lang}
      />

      <OverviewCard
        title={t.sampling}
        desc={t.sampling_desc}
        value={summary.samples_count}
        data={data.samples_over_time}
        icon={<Activity size={18} />}
        accent="from-green-500/20 to-emerald-500/10"
        footer={t.open}
        interval={t.interval}
        realtime={t.realtime}
        onClick={() => router.push("/analytics/sampling")}
        lang={lang}
      />

      <OverviewCard
        title={t.sites}
        desc={t.sites_desc}
        value={summary.sites_count}
        data={data.sites_trend}
        icon={<MapPinned size={18} />}
        accent="from-orange-500/20 to-yellow-500/10"
        footer={t.open}
        interval={t.interval}
        realtime={t.realtime}
        onClick={() => router.push("/analytics/sites")}
        lang={lang}
      />

      <OverviewCard
        title={t.lab}
        desc={t.lab_desc}
        value={summary.lab_results_count}
        data={data.lab_trend}
        icon={<FlaskConical size={18} />}
        accent="from-purple-500/20 to-fuchsia-500/10"
        footer={t.open}
        interval={t.interval}
        realtime={t.realtime}
        onClick={() => router.push("/analytics/lab")}
        lang={lang}
      />

    </div>
  );
}

function OverviewCard({
  title,
  desc,
  value,
  data,
  onClick,
  icon,
  accent,
  footer,
  realtime,
  interval,
  lang,
}: any) {

  const latest =
    data?.length > 1
      ? data[data.length - 1]?.value -
        data[data.length - 2]?.value
      : 0;

  return (
    <div
      onClick={onClick}
      className="
        group relative overflow-hidden
        rounded-3xl border border-white/10
        bg-white/[0.03]
        backdrop-blur-2xl
        p-5 md:p-6
        cursor-pointer
        transition-all duration-500
        hover:scale-[1.02]
        hover:border-white/20
        hover:bg-white/[0.05]
        shadow-[0_0_40px_rgba(0,0,0,0.45)]
      "
    >

      {/* BACKGROUND */}
      <div
        className={`
          absolute inset-0 opacity-80
          bg-gradient-to-br ${accent}
        `}
      />

      {/* GLOW */}
      <div className="
        absolute -top-20 -right-20
        w-48 h-48 rounded-full
        bg-white/5 blur-3xl
      " />

      <div className="relative z-10">

        {/* HEADER */}
        <div className="flex items-start justify-between">

          <div>
            <p className="text-white text-sm font-medium tracking-wide">
              {title}
            </p>

            <p className="text-neutral-500 text-xs mt-1">
              {desc}
            </p>
          </div>

          <div className="
            w-10 h-10 rounded-2xl
            border border-white/10
            bg-white/5
            flex items-center justify-center
            text-white
            backdrop-blur-xl
          ">
            {icon}
          </div>

        </div>

        {/* VALUE */}
        <div className="mt-6 flex items-end justify-between">

          <div>

            <h2 className="
              text-4xl font-semibold tracking-tight
              text-white
            ">
              {value ?? 0}
            </h2>

            <div className="flex items-center gap-2 mt-2">

              <div className="
                px-2 py-1 rounded-full
                bg-green-500/10
                border border-green-500/20
                text-green-400 text-[10px]
                flex items-center gap-1
              ">
                <ArrowUpRight size={10} />

                {latest >= 0 ? "+" : ""}
                {latest}
              </div>

              <span className="text-[10px] text-neutral-500">
                {interval}
              </span>

            </div>

          </div>

        </div>

        {/* CHART */}
        <div className="h-[90px] mt-6 w-full min-h-[90px]">

          <ResponsiveContainer width="100%" height={90}>
            <AreaChart data={data || []}>

              <defs>
                <linearGradient
                  id={`gradient-${title}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#22c55e"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor="#22c55e"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <XAxis dataKey="date" hide />

              <YAxis hide />

              <Tooltip
                cursor={false}
                contentStyle={{
                  background: "rgba(10,10,10,0.95)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "14px",
                  color: "#fff",
                  fontSize: "12px",
                  backdropFilter: "blur(12px)",
                }}
                labelFormatter={(label) =>
                  new Date(label).toLocaleDateString(
                    lang === "de" ? "de-DE" : "en-US",
                    {
                      month: "short",
                      year: "2-digit",
                    }
                  )
                }
              />

              <Area
                type="monotone"
                dataKey="value"
                stroke="#22c55e"
                strokeWidth={2.5}
                fill={`url(#gradient-${title})`}
              />

              <Line
                type="monotone"
                dataKey="value"
                stroke="#22c55e"
                strokeWidth={2.5}
                dot={false}
              />

            </AreaChart>
          </ResponsiveContainer>

        </div>

        {/* FOOTER */}
        <div className="
          mt-4 flex items-center justify-between
          text-xs
        ">

          <span className="text-neutral-500">
            {realtime}
          </span>

          <div className="
            text-white flex items-center gap-1
            group-hover:translate-x-1
            transition-transform
          ">
            {footer}
            <ArrowUpRight size={13} />
          </div>

        </div>

      </div>
    </div>
  );
}