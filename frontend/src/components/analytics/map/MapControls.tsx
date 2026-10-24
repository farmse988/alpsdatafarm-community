"use client";

import { MAP_CONFIG } from "@/config/map";

import { BODENKARTE_LAYERS } from "@/lib/analytics_global/map/layers/bodenkarteLayer";

export default function MapControls({
  activeBodenKey,
  setActiveBodenKey,
  showInvekos,
  setShowInvekos,
  invekosYear,
  setInvekosYear,
  sites,
  currentZoom,
  map,
}: any) {
  return (
    <div className="grid grid-cols-2 gap-3">

      {/* BODENKARTE */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">
        <div className="text-white text-sm font-medium">🗺 Bodenkarte</div>

        <div className="flex flex-wrap gap-2">
          {BODENKARTE_LAYERS.map((l) => (
            <button
              key={l.key}
              onClick={() =>
                setActiveBodenKey(activeBodenKey === l.key ? null : l.key)
              }
              className={`px-3 py-1 text-xs rounded-full ${
                activeBodenKey === l.key
                  ? "bg-amber-400 text-black"
                  : "bg-neutral-800 text-white hover:bg-neutral-700"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* INVEKOS */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-3">

        <div className="flex justify-between items-center">
          <div className="text-white text-sm font-medium">🌾 INVEKOS</div>

          <button
            onClick={() => setShowInvekos(!showInvekos)}
            className={`px-3 py-1 text-xs rounded-full ${
              showInvekos
                ? "bg-green-500 text-black"
                : "bg-neutral-800 text-white"
            }`}
          >
            {showInvekos ? "An" : "Aus"}
          </button>
        </div>

        {showInvekos && (
          <div className="space-y-2">

            {/* YEAR SELECT */}
            <select
              value={invekosYear}
              onChange={(e) => setInvekosYear(e.target.value)}
              className="w-full bg-neutral-800 text-white text-xs p-2 rounded"
            >
              {MAP_CONFIG.INVEKOS_YEARS.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>

            {/* ZOOM WARNING + ACTION */}
            {currentZoom < MAP_CONFIG.INVEKOS_MIN_ZOOM && (
              <div className="flex items-center justify-between gap-2">

                <p className="text-xs text-amber-400">
                  ⚠ Zoom ≥ {MAP_CONFIG.INVEKOS_MIN_ZOOM} erforderlich
                </p>

                <button
                  onClick={() =>
                    map?.easeTo({ zoom: MAP_CONFIG.INVEKOS_MIN_ZOOM })
                  }
                  className="text-xs px-2 py-1 bg-amber-400 text-black rounded"
                >
                  Zoom +
                </button>

              </div>
            )}

          </div>
        )}

        <div className="text-xs text-gray-400">
          {sites.length} Sites geladen
        </div>
      </div>

    </div>
  );
}