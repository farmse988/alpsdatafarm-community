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
  const mapRef = useRef<maplibregl.Map | null>(null);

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
        if (site.lat == null || site.lng == null) return;

        const popupNode = document.createElement("div");
        popupNode.className = "text-black text-sm";
        popupNode.style.fontSize = "13px";

        const strong = document.createElement("strong");
        strong.textContent = String(site.name ?? "");
        popupNode.appendChild(strong);
        popupNode.appendChild(document.createElement("br"));

        const fs = document.createElement("span");
        fs.textContent = String(site.farming_system?.name || "No system");
        popupNode.appendChild(fs);
        popupNode.appendChild(document.createElement("br"));

        const coords = document.createElement("span");
        coords.style.fontSize = "11px";
        coords.style.color = "#555";
        coords.textContent = `${Number(site.lat).toFixed(4)}, ${Number(site.lng).toFixed(4)}`;
        popupNode.appendChild(coords);
        popupNode.appendChild(document.createElement("br"));
        popupNode.appendChild(document.createElement("br"));

        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "OK";
        btn.style.cssText =
          "background:#22c55e;color:black;padding:4px 8px;border-radius:6px;font-size:12px;";
        btn.addEventListener("click", () => onSelect(site));
        popupNode.appendChild(btn);

        const popup = new maplibregl.Popup({ offset: 25 }).setDOMContent(popupNode);

        new maplibregl.Marker()
          .setLngLat([site.lng, site.lat])
          .setPopup(popup)
          .addTo(map);
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [sites, onSelect]);

  return (
    <div
      ref={mapContainer}
      className="w-full h-[450px] rounded-xl border border-neutral-800 overflow-hidden"
    />
  );
}