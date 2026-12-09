"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

// Dark base map (Carto)
const STREET_STYLE =
  "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json";

// Satellite base map (Esri)
const SATELLITE_STYLE = {
  version: 8,
  sources: {
    esri: {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      ],
      tileSize: 256,
    },
  },
  layers: [
    {
      id: "satellite",
      type: "raster",
      source: "esri",
    },
  ],
};

export default function SiteMap({
  onSelect,
}: {
  onSelect: (lat: number, lng: number) => void;
}) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const [layer, setLayer] = useState<"dark" | "satellite">("dark");

  // Initialise the map with the dark style by default.
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: STREET_STYLE, // Default to the street map.
      center: [10.0, 47.0],
      zoom: 5,
    });

    mapRef.current = map;

    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;

      onSelect(lat, lng);

      if (markerRef.current) {
        markerRef.current.setLngLat([lng, lat]);
      } else {
        markerRef.current = new maplibregl.Marker()
          .setLngLat([lng, lat])
          .addTo(map);
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch layers safely.
  useEffect(() => {
    if (!mapRef.current) return;

    const style =
      layer === "dark" ? STREET_STYLE : SATELLITE_STYLE;

    mapRef.current.setStyle(style);
  }, [layer]);

  return (
    <div className="space-y-3">

      {/* SWITCH */}
      <div className="flex gap-2">
   <button
          onClick={() => setLayer("satellite")}
          className={`px-3 py-1 text-sm rounded border ${
            layer === "satellite"
              ? "border-green-400 text-green-400"
              : "border-neutral-700 text-neutral-400"
          }`}
        >
          Satellite
        </button>


        <button
          onClick={() => setLayer("dark")}
          className={`px-3 py-1 text-sm rounded border ${
            layer === "dark"
              ? "border-green-400 text-green-400"
              : "border-neutral-700 text-neutral-400"
          }`}
        >
          Street Map
        </button>

     
      </div>

      {/* MAP */}
      <div
        ref={mapContainer}
        className="w-full h-[420px] rounded-xl overflow-hidden border border-neutral-800"
      />
    </div>
  );
}