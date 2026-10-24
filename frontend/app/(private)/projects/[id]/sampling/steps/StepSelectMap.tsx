"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function StepSelectMap({
  sites,
  selectedSite,
  onSelect,
}: {
  sites: any[];
  selectedSite: any;
  onSelect: (site: any) => void;
}) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://demotiles.maplibre.org/style.json",
      center: [10, 47],
      zoom: 6,
    });

    mapRef.current = map;

    map.on("load", () => {
      sites.forEach((site) => {
        if (!site.lat || !site.lng) return;

        // 👉 Popup Content
        const popupNode = document.createElement("div");
        popupNode.className = "text-black text-sm";

        popupNode.innerHTML = `
          <div style="font-size:13px">
            <strong>${site.name}</strong><br/>
            ${site.farming_system?.name || "No system"}<br/>
            <span style="font-size:11px;color:#555;">
              ${site.lat.toFixed(4)}, ${site.lng.toFixed(4)}
            </span>
            <br/><br/>
            <button id="select-btn-${site.id}" 
              style="background:#22c55e;color:black;padding:4px 8px;border-radius:6px;font-size:12px;">
              OK
            </button>
          </div>
        `;

        const popup = new maplibregl.Popup({
          offset: 25,
        }).setDOMContent(popupNode);

        // 👉 Marker
        const marker = new maplibregl.Marker()
          .setLngLat([site.lng, site.lat])
          .setPopup(popup)
          .addTo(map);

      
        popup.on("open", () => {
          const btn = document.getElementById(`select-btn-${site.id}`);
          if (btn) {
            btn.onclick = () => onSelect(site);
          }
        });
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [sites]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-[450px] rounded-xl border border-neutral-800 overflow-hidden"
    />
  );
}