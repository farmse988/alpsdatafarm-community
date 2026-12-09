import maplibregl from "maplibre-gl";

export function useSites(map: any) {
  const markers: maplibregl.Marker[] = [];

  const render = (sites: any[]) => {
    if (!map) return;

    // Optionally remove the old markers.
    markers.forEach((m) => m.remove());
    markers.length = 0;

    sites.forEach((s) => {
      if (!s.lat || !s.lng) return;

      const marker = new maplibregl.Marker({ color: "#4ade80" })
        .setLngLat([s.lng, s.lat])
        .addTo(map);

      markers.push(marker);
    });
  };

  return { render };
}