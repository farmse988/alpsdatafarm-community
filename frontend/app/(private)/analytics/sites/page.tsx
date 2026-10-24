"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import Supercluster from "supercluster";

import api from "@/lib/api";
import MapCanvas from "@/components/analytics/map/MapCanvas";

import { BASE_STYLES } from "@/config/map_dashboard_site";

type Site = {
  id: number;
  name: string;
  lat: number;
  lng: number;
  is_owner: boolean;
  access: "owner" | "shared";
  project: string;
  farming_system: string;
};




type Props = {
  onReady: (map: maplibregl.Map) => void;
  activeBase: number;
};


export default function SitesMapPage() {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [sites, setSites] = useState<Site[]>([]);
  const [search, setSearch] = useState("");
  const [styleIndex, setStyleIndex] = useState(3);

  // -----------------------------
  // LOAD DATA
  // -----------------------------
  useEffect(() => {
    api.get("/analytics/sites/")
      .then((res) => setSites(res.data))
      .catch(console.error);
  }, []);

  // -----------------------------
  // FILTER SITES
  // -----------------------------
  const visibleSites = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return sites;

    return sites.filter((s) =>
      s.name.toLowerCase().includes(q)
    );
  }, [sites, search]);

  // -----------------------------
  // SUPERCLUSTER
  // -----------------------------
  const cluster = useMemo(() => {
    return new Supercluster({
      radius: 60,
      maxZoom: 16,
    }).load(
      visibleSites.map((s) => ({
        type: "Feature",
        properties: { cluster: false, site: s },
        geometry: {
          type: "Point",
          coordinates: [s.lng, s.lat],
        },
      }))
    );
  }, [visibleSites]);

  // -----------------------------
  // MARKERS + POPUP
  // -----------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !cluster) return;

    const update = () => {
      const zoom = map.getZoom();
      const bounds = map.getBounds();

      const clusters = cluster.getClusters(
        [
          bounds.getWest(),
          bounds.getSouth(),
          bounds.getEast(),
          bounds.getNorth(),
        ],
        Math.floor(zoom)
      );

      // cleanup
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      clusters.forEach((c: any) => {
        const el = document.createElement("div");
        const isCluster = c.properties.cluster;

        // -----------------------------
        // CLUSTER
        // -----------------------------
        if (isCluster) {
          el.innerHTML = `
            <div style="
              width:36px;height:36px;border-radius:999px;
              background:rgba(255,255,255,0.12);
              display:flex;align-items:center;justify-content:center;
              color:white;font-size:12px;
              border:1px solid rgba(255,255,255,0.25);
              backdrop-filter: blur(6px);
            ">
              ${c.properties.point_count}
            </div>
          `;

          el.onclick = () => {
            const [lng, lat] = c.geometry.coordinates;
            map.flyTo({ center: [lng, lat], zoom: zoom + 2 });
          };
        }

        // -----------------------------
        // SITE MARKER
        // -----------------------------
        else {
          const site: Site = c.properties.site;
          const color = site.is_owner ? "#34d399" : "#38bdf8";

          el.innerHTML = `
            <div style="
              width:14px;height:14px;border-radius:999px;
              background:${color};
              box-shadow:0 0 18px ${color};
            "></div>
          `;

          el.onclick = () => {
            map.flyTo({
              center: [site.lng, site.lat],
              zoom: 12,
              speed: 1.3,
            });
          };

          const clearCloseTimer = () => {
            if (closeTimerRef.current !== null) {
              window.clearTimeout(closeTimerRef.current);
              closeTimerRef.current = null;
            }
          };

          const closePopup = () => {
            popupRef.current?.remove();
            popupRef.current = null;
            closeTimerRef.current = null;
          };

          const openPopup = () => {
            clearCloseTimer();
            popupRef.current?.remove();

            const popup = new maplibregl.Popup({
              closeButton: false,
              closeOnClick: false,
              offset: 14,
              className: "site-popup",
            })
              .setLngLat([site.lng, site.lat])
              .setHTML(`
                <div style="
                  min-width:200px;
                  color:white;
                  padding:10px;
                  background:rgba(0,0,0,0.8);
                  border:1px solid rgba(255,255,255,0.15);
                  border-radius:12px;
                  backdrop-filter: blur(10px);
                ">
                  <div style="font-weight:700;font-size:13px;">
                    ${site.name}
                  </div>

                  <div style="opacity:0.6;font-size:11px;margin-top:2px;">
                    ${site.project}
                  </div>

                  <div style="opacity:0.5;font-size:10px;margin-top:4px;">
                    ${site.farming_system}
                  </div>

                  <button
                    id="open-${site.id}"
                    style="
                      margin-top:10px;
                      width:100%;
                      padding:6px;
                      border-radius:8px;
                      background:#34d399;
                      color:black;
                      font-weight:600;
                      border:none;
                      cursor:pointer;
                    "
                  >
                    Standort erkunden →
                  </button>
                </div>
              `)
              .addTo(map);

            popupRef.current = popup;

            const popupEl = popup.getElement();
            if (popupEl) {
              popupEl.addEventListener("mouseenter", clearCloseTimer);
              popupEl.addEventListener("mouseleave", () => {
                closeTimerRef.current = window.setTimeout(closePopup, 120);
              });
            }

            setTimeout(() => {
              const btn = document.getElementById(`open-${site.id}`);
              if (btn) {
                btn.onclick = () => {
                  window.location.href = "/analytics#mapview";
                };
              }
            }, 0);
          };

          el.onmouseenter = () => {
            openPopup();
          };

          el.onmouseleave = () => {
            closeTimerRef.current = window.setTimeout(closePopup, 120);
          };
        }

        new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(c.geometry.coordinates)
          .addTo(map);
      });

      map.triggerRepaint();
    };

    map.on("load", update);
    map.on("move", update);
    map.on("zoom", update);

    update();

    return () => {
      map.off("load", update);
      map.off("move", update);
      map.off("zoom", update);

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      popupRef.current?.remove();
      popupRef.current = null;
    };
  }, [cluster]);

  // -----------------------------
  // STYLE SWITCH
  // -----------------------------
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.setStyle(BASE_STYLES[styleIndex].url);
  }, [styleIndex]);

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">

      <MapCanvas
        onReady={(map: maplibregl.Map) => (mapRef.current = map)}
        activeBase={styleIndex}
      />

      {/* STYLE SWITCH */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        {BASE_STYLES.map((style, idx) => (
          <button
            key={style.label}
            onClick={() => setStyleIndex(idx)}
            className={`px-3 py-2 rounded-md text-xs border backdrop-blur-xl ${idx === styleIndex
                ? "bg-emerald-400 text-black border-emerald-400"
                : "bg-black/60 text-white border-white/10"
              }`}
          >
            {style.label}
          </button>
        ))}
      </div>

      {/* SEARCH */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search sites..."
          className="w-[340px] px-4 py-2 rounded-full bg-black/60 text-white border border-white/10 backdrop-blur-xl"
        />
      </div>

      {/* LEGEND */}
      <div className="absolute bottom-4 right-4 z-20 bg-black/60 border border-white/10 backdrop-blur-xl rounded-xl p-3 text-xs text-white space-y-2">
        <div className="font-semibold text-neutral-300 mb-1">Legend</div>

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
          <span>Owner (your project)</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
          <span>Shared project</span>
        </div>
      </div>

      {/* GLOW */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
    </div>
  );
}