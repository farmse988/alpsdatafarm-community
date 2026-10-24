"use client";

import { useState, useRef } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import api from "@/lib/api";

import { useLang } from "@/lib/i18n/langContext";
import { stepSampleText } from "@/lib/i18n/project/sampling/stepSample";

function formatDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

export default function StepSample({
  form,
  setForm,
  depths,
  types,
  setDepths,
  setTypes,
  onBack,
  onNext,
}: any) {
  const { lang } = useLang();
  const t = stepSampleText[lang];

  const [depthRange, setDepthRange] = useState({ from: 0, to: 10 });
  const [newDepthOpen, setNewDepthOpen] = useState(false);

  const [newTypeOpen, setNewTypeOpen] = useState(false);
  const [newType, setNewType] = useState("");

  const trackRef = useRef<HTMLDivElement>(null);

  const createDepth = async () => {
    const label = `${depthRange.from}-${depthRange.to} cm`;

    const res = await api.post("/sampling/depths/", {
      label,
      upper_boundary: depthRange.from,
      lower_boundary: depthRange.to,
    });

    setDepths([...depths, res.data]);
    setForm({ ...form, depth: res.data.id });
    setNewDepthOpen(false);
  };

  const createType = async () => {
    const res = await api.post("/sampling/sample-types/", { name: newType });

    setTypes([...types, res.data]);
    setForm({ ...form, soil_sample_type: res.data.id });

    setNewType("");
    setNewTypeOpen(false);
  };

  const startDrag = (e: React.PointerEvent, which: "from" | "to") => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);

    const rect = trackRef.current!.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      const val = Math.round(ratio * 200);

      setDepthRange((prev) =>
        which === "from"
          ? { ...prev, from: Math.min(val, prev.to - 1) }
          : { ...prev, to: Math.max(val, prev.from + 1) }
      );
    };

    el.addEventListener("pointermove", onMove as any);

    el.addEventListener(
      "pointerup",
      () => el.removeEventListener("pointermove", onMove as any),
      { once: true }
    );
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <p className="text-neutral-400 text-sm">{t.header.title}</p>
        <p className="text-white font-medium">{t.header.subtitle}</p>
      </div>

      {/* DEPTH */}
      <div className="space-y-3">
        <label className="text-sm text-neutral-400">{t.depth.title}</label>

        <select
          value={form.depth ?? ""}
          onChange={(e) => setForm({ ...form, depth: Number(e.target.value) })}
          className="w-full p-3 bg-black border border-neutral-800 rounded-md"
        >
          <option value="">{t.depth.select}</option>
          {depths.map((d: any) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>

        <button onClick={() => setNewDepthOpen(!newDepthOpen)} className="text-sm text-green-400">
          {t.depth.add}
        </button>

        {newDepthOpen && (
          <div className="border border-neutral-800 p-4 rounded-md space-y-3">
            <p className="text-xs text-neutral-500">{t.depth.createTitle}</p>

            <div className="relative h-5 mx-3">
              <div
                ref={trackRef}
                className="absolute top-1/2 left-0 right-0 h-1 bg-neutral-800 rounded-full -translate-y-1/2"
              />

              <div
                className="absolute top-1/2 h-1 bg-green-400 rounded-full -translate-y-1/2"
                style={{
                  left: `${(depthRange.from / 200) * 100}%`,
                  width: `${((depthRange.to - depthRange.from) / 200) * 100}%`,
                }}
              />

              <div
                className="absolute top-1/2 w-5 h-5 bg-green-400 rounded-full -translate-y-1/2 cursor-grab"
                style={{ left: `${(depthRange.from / 200) * 100}%` }}
                onPointerDown={(e) => startDrag(e, "from")}
              />

              <div
                className="absolute top-1/2 w-5 h-5 bg-green-400 rounded-full -translate-y-1/2 cursor-grab"
                style={{ left: `${(depthRange.to / 200) * 100}%` }}
                onPointerDown={(e) => startDrag(e, "to")}
              />
            </div>

            <div className="text-sm text-white">
              {t.depth.label}: {depthRange.from}–{depthRange.to} cm
            </div>

            <button onClick={createDepth} className="bg-green-400 text-black px-3 py-1 rounded-md text-sm">
              {t.depth.createBtn}
            </button>
          </div>
        )}
      </div>

      {/* TYPE */}
      <div className="space-y-2">
        <label className="text-sm text-neutral-400">{t.type.title}</label>

        <select
          value={form.soil_sample_type ?? ""}
          onChange={(e) =>
            setForm({ ...form, soil_sample_type: Number(e.target.value) })
          }
          className="w-full p-3 bg-black border border-neutral-800 rounded-md"
        >
          <option value="">{t.type.select}</option>

          {types.map((t2: any) => (
            <option key={t2.id} value={t2.id}>
              {t2.name}
            </option>
          ))}
        </select>

        <button onClick={() => setNewTypeOpen(!newTypeOpen)} className="text-sm text-green-400">
          {t.type.add}
        </button>

        {newTypeOpen && (
          <div className="space-y-2 border border-neutral-800 p-3 rounded-md">
            <input
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              placeholder={t.type.placeholder}
              className="w-full p-2 bg-black border border-neutral-700 rounded-md"
            />

            <button onClick={createType} className="bg-green-400 text-black px-3 py-1 rounded-md text-sm">
              {t.type.save}
            </button>
          </div>
        )}
      </div>

      {/* DATE */}
      <div className="space-y-2">
        <label className="text-sm text-neutral-400">{t.date.title}</label>

        <div className="border border-neutral-800 rounded-md p-3 bg-black">
          <DayPicker
            mode="single"
            selected={
              form.sampling_date
                ? new Date(form.sampling_date + "T00:00:00")
                : undefined
            }
            onSelect={(date) => {
              if (!date) return;
              setForm({ ...form, sampling_date: formatDate(date) });
            }}
          />
        </div>
      </div>

      {/* META */}
      <input
        placeholder={t.meta.labId}
        value={form.lab_id}
        onChange={(e) => setForm({ ...form, lab_id: e.target.value })}
        className="w-full p-3 bg-black border border-neutral-800 rounded-md"
      />

      <textarea
        placeholder={t.meta.comment}
        value={form.comment}
        onChange={(e) => setForm({ ...form, comment: e.target.value })}
        className="w-full p-3 bg-black border border-neutral-800 rounded-md h-24"
      />

      {/* ACTIONS */}
      <div className="flex gap-3">
        <button onClick={onBack} className="text-neutral-400">
          {t.actions.back}
        </button>

        <button onClick={onNext} className="bg-green-400 text-black px-4 py-2 rounded-md">
          {t.actions.continue}
        </button>
      </div>
    </div>
  );
}