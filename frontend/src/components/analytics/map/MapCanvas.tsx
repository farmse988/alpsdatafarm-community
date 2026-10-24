"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import { MAP_CONFIG } from "@/config/map";

export default function MapCanvas({ onReady, activeBase }: any) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);

  // init map
  useEffect(() => {
    if (!ref.current) return;

    const map = new maplibregl.Map({
      container: ref.current,
      style: MAP_CONFIG.BASE_STYLES[0].url,
      center: [14, 47.5],
      zoom: 6,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    mapRef.current = map;
    onReady(map);

    return () => map.remove();
  }, []);

  // style switch
  useEffect(() => {
  if (!mapRef.current) return;

  const map = mapRef.current;

  const handleStyle = () => {
    onReady(map);
  };

  map.setStyle(MAP_CONFIG.BASE_STYLES[activeBase].url);

  map.once("styledata", handleStyle);
}, [activeBase]);

  return <div ref={ref} className="w-full h-full" />;
}