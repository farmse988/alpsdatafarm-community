import { useCallback, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import { addInvekosLayer } from "@/lib/analytics_global/map/layers/invekosLayer";

const API =
  "https://gis.lfrz.gv.at/api/geodata/i009501/ogc/features/v1";

export function useInvekos(map: maplibregl.Map | null) {
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<any>(null);

  const [loading, setLoading] = useState(false);

  const load = useCallback(
    (year: string) => {
      if (!map) return;

      clearTimeout(timeoutRef.current);

      timeoutRef.current = setTimeout(async () => {
        try {
          setLoading(true);

          const b = map.getBounds();

          const bbox = [
            b.getWest(),
            b.getSouth(),
            b.getEast(),
            b.getNorth(),
          ].join(",");

          abortRef.current?.abort();

          const controller = new AbortController();
          abortRef.current = controller;

          const url =
            `${API}/collections/i009501:invekos_schlaege_${year}_polygon/items` +
            `?f=application/json&bbox=${bbox}&limit=2000`;

          const res = await fetch(url, {
            signal: controller.signal,
          });

          const geojson = await res.json();

          addInvekosLayer(map, geojson);

        } catch (e: any) {
          if (e.name !== "AbortError") {
            console.error("INVEKOS error:", e);
          }
        } finally {
          setLoading(false);
        }
      }, 300);
    },
    [map]
  );

  return { load, loading };
}