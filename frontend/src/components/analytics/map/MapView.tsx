"use client";

import { useEffect, useRef, useState } from "react";
import MapCanvas from "./MapCanvas";
import MapControls from "./MapControls";
import MapLayerControl from "./MapLayerControl";
import api from "@/lib/api";

import { MAP_CONFIG } from "@/config/map";
import { useInvekos } from "@/hooks/analytics/map/useInvekos";
import { useBodenkarte } from "@/hooks/analytics/map/useBodenkarte";
import { BODENKARTE_LAYERS } from "@/lib/analytics_global/map/layers/bodenkarteLayer";
import {
  bindSitesLayer,
  refreshSites,
  EMPTY_FC,
} from "@/lib/analytics_global/map/layers/sitesLayer";

// Convert API responses (list or paginated) to GeoJSON.
const toGeoJSON = (data: any) => {
  const list = data?.results ?? data ?? [];
  return {
    type: "FeatureCollection",
    features: list.map((s: any) => ({
      type: "Feature",
      id: s.id,
      properties: {
        id: s.id,
        name: s.name,
        farming_system_name: s.farming_system?.name,
      },
      geometry: { type: "Point", coordinates: [s.lng, s.lat] },
    })),
  } as any;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export default function MapView() {
  const [map, setMap] = useState<any>(null);

  const [sites, setSites] = useState<any[]>([]); // Sites in the current viewport only
  const [showInvekos, setShowInvekos] = useState(false);
  const [invekosYear, setInvekosYear] = useState("2024_2");

  const [activeBodenKey, setActiveBodenKey] = useState<string | null>(null);
  const [activeBase, setActiveBase] = useState(0);

  const [zoom, setZoom] = useState(0);
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const { load: loadInvekos, loading } = useInvekos(map);

  const [bodenLegend, setBodenLegend] = useState<any[]>([]);
  const { toggle } = useBodenkarte(map);

  const sitesGeoJSON = useRef<any>(EMPTY_FC);
  const sitesAbort = useRef<AbortController | null>(null);

  // ---------------------------
  // Load sites immediately, then reload them after each map move within the viewport.
  // ---------------------------
  useEffect(() => {
    if (!map) return;
    let timer: ReturnType<typeof setTimeout>;

    const load = async () => {
      sitesAbort.current?.abort(); // Discard the previous request.
      const ctrl = new AbortController();
      sitesAbort.current = ctrl;

      const b = map.getBounds();
      const bbox = [
        clamp(b.getWest(), -180, 180),
        clamp(b.getSouth(), -90, 90),
        clamp(b.getEast(), -180, 180),
        clamp(b.getNorth(), -90, 90),
      ].join(",");

      try {
        const res = await api.get("/sites/", { params: { bbox }, signal: ctrl.signal });
        const fc = toGeoJSON(res.data);
        sitesGeoJSON.current = fc;
        setSites(fc.features.map((f: any) => f.properties));
        refreshSites(map, fc);
      } catch (e: any) {
        if (e?.code === "ERR_CANCELED" || e?.name === "CanceledError") return;
        console.error(e);
      }
    };

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(load, 250); // Debounce
    };

    load(); // Load immediately without waiting for the style or "load" event.
    map.on("moveend", schedule);

    return () => {
      clearTimeout(timer);
      sitesAbort.current?.abort();
      map.off("moveend", schedule);
    };
  }, [map]);

  // Restore layers automatically after every style switch.
  useEffect(() => {
    if (!map) return;
    return bindSitesLayer(map, () => sitesGeoJSON.current);
  }, [map]);

  // ---------------------------
  // Zoom tracking
  // ---------------------------
  useEffect(() => {
    if (!map) return;

    const updateZoom = () => setZoom(Math.floor(map.getZoom()));

    map.on("move", updateZoom);
    updateZoom();

    return () => map.off("move", updateZoom);
  }, [map]);

  // ---------------------------
  // Bodenkarte
  // ---------------------------
  useEffect(() => {
    if (!map) return;

    const layer = BODENKARTE_LAYERS.find((l) => l.key === activeBodenKey);

    const run = async () => {
      const legend = await toggle(layer?.url ?? null);
      setBodenLegend(legend || []);
    };

    if (map.isStyleLoaded()) run();
    else map.once("styledata", run);
  }, [activeBodenKey, map]);

  // ---------------------------
  // INVEKOS
  // ---------------------------
  useEffect(() => {
    if (!map) return;

    const handler = () => {
      if (!showInvekos) return;
      if (map.getZoom() < MAP_CONFIG.INVEKOS_MIN_ZOOM) return;

      loadInvekos(invekosYear);
    };

    map.on("moveend", handler);
    return () => map.off("moveend", handler);
  }, [map, showInvekos, invekosYear]);

  return (
    <div id="mapview" className="w-full h-[700px] flex flex-col gap-3">
      <MapControls
        activeBodenKey={activeBodenKey}
        setActiveBodenKey={setActiveBodenKey}
        showInvekos={showInvekos}
        setShowInvekos={setShowInvekos}
        invekosYear={invekosYear}
        setInvekosYear={setInvekosYear}
        sites={sites}
        currentZoom={zoom}
        map={map}
      />

      <div className="flex-1 relative rounded-xl overflow-hidden border border-neutral-800">
        <MapCanvas onReady={setMap} activeBase={activeBase} />

        <MapLayerControl
          activeBase={activeBase}
          setActiveBase={setActiveBase}
          showLayerMenu={showLayerMenu}
          setShowLayerMenu={setShowLayerMenu}
        />

        {loading && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/80 text-white text-xs px-3 py-1 rounded-full">
            INVEKOS lädt...
          </div>
        )}

        {bodenLegend.length > 0 && (
          <div className="absolute bottom-3 left-3 z-10 bg-black/80 text-white text-xs p-3 rounded-xl border border-neutral-700 max-h-60 overflow-auto">
            <div className="font-semibold mb-2">Legende</div>

            <div className="space-y-1">
              {bodenLegend.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ background: item.color }} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}