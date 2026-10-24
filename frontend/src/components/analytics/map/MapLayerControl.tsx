"use client";

import { MAP_CONFIG } from "@/config/map";

export default function MapLayerControl({
  activeBase,
  setActiveBase,
  showLayerMenu,
  setShowLayerMenu,
}: any) {
  return (
    <div className="absolute bottom-10 right-3 z-10">

      {/* BUTTON */}
      <button
        onClick={() => setShowLayerMenu(!showLayerMenu)}
        className="w-10 h-10 bg-white rounded-lg shadow-lg flex items-center justify-center hover:bg-gray-100 transition-all"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#333"
          strokeWidth="2"
        >
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      </button>

      {/* MENU */}
      {showLayerMenu && (
        <div className="absolute bottom-12 right-0 bg-white rounded-xl shadow-2xl p-3 w-48 space-y-1">

          <p className="text-xs text-gray-500 font-medium px-1 mb-2">
            Kartentyp
          </p>

          {MAP_CONFIG.BASE_STYLES.map((s: any, i: number) => (
            <button
              key={s.label}
              onClick={() => {
                setActiveBase(i);
                setShowLayerMenu(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-all
                ${
                  activeBase === i
                    ? "bg-green-100 text-green-700 font-medium"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}