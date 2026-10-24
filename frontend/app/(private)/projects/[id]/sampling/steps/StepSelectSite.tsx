"use client";

import { useState } from "react";
import SiteSelectMap from "./StepSelectMap";

export default function StepSelectSite({
  sites,
  selectedSite,
  setSelectedSite,
  onNext,
  t,
}: any) {
  const [mode, setMode] = useState<"list" | "map">("list");

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="space-y-1">
        <p className="text-neutral-400 text-sm">
          {t.header.title}
        </p>
        <p className="text-white">
          {t.header.subtitle}
        </p>
      </div>

      {/* MODE SWITCH */}
      <div className="flex gap-2">
        <button
          onClick={() => setMode("list")}
          className={`px-3 py-1 text-sm rounded border
            ${mode === "list"
              ? "border-green-400 text-green-400"
              : "border-neutral-700 text-neutral-400"
            }`}
        >
          {t.mode.list}
        </button>

        <button
          onClick={() => setMode("map")}
          className={`px-3 py-1 text-sm rounded border
            ${mode === "map"
              ? "border-green-400 text-green-400"
              : "border-neutral-700 text-neutral-400"
            }`}
        >
          {t.mode.map}
        </button>
      </div>

      {/* LIST MODE */}
      {mode === "list" && (
        <div className="space-y-2">

          {sites.map((s: any) => (
            <button
              key={s.id}
              onClick={() => setSelectedSite(s)}
              className={`w-full text-left p-4 rounded-xl border transition
                ${selectedSite?.id === s.id
                  ? "border-green-400 bg-neutral-900"
                  : "border-neutral-800 hover:border-neutral-600"
                }`}
            >

              <p className="text-white font-medium">
                {s.name}
              </p>

              <p className="text-neutral-400 text-sm mt-1">
                {s.farming_system?.name || t.fallback.noSystem}
                {" · "}
                {s.lat?.toFixed(4)}, {s.lng?.toFixed(4)}
              </p>

            </button>
          ))}

        </div>
      )}

      {/* MAP MODE */}
      {mode === "map" && (
        <SiteSelectMap
          sites={sites}
          selectedSite={selectedSite}
          onSelect={setSelectedSite}
        />
      )}

      {/* SELECTED INFO */}
      {selectedSite && (
        <div className="text-sm text-neutral-400 space-y-1">

          <p className="text-white font-medium">
            {t.selected.title}: {selectedSite.name}
          </p>

          <p>
            🌱 {t.selected.system}:{" "}
            <span className="text-white">
              {selectedSite.farming_system?.name || t.fallback.noSystem}
            </span>
          </p>

          <p>
            📍 {t.selected.coordinates}:{" "}
            <span className="text-white">
              {selectedSite.lat?.toFixed(5)}, {selectedSite.lng?.toFixed(5)}
            </span>
          </p>

        </div>
      )}

      {/* ACTION */}
      <button
        disabled={!selectedSite}
        onClick={onNext}
        className="bg-green-400 text-black px-4 py-2 rounded-md disabled:opacity-40"
      >
        {t.actions.continue}
      </button>

    </div>
  );
}