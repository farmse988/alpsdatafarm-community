import maplibregl from "maplibre-gl";

const SOURCE = "sites";
const L_CLUSTER = "sites-cluster";
const L_COUNT = "sites-cluster-count";
const L_POINT = "sites-point";

export const EMPTY_FC = { type: "FeatureCollection", features: [] } as any;

// Event-Handler nur einmal pro Map-Instanz binden
const bound = new WeakSet<object>();

export function ensureSitesLayer(map: any, data: any) {
  if (!map || !map.isStyleLoaded()) return;

  // Source nur einmal anlegen, danach nur Daten austauschen
  const src = map.getSource(SOURCE);
  if (src) {
    src.setData(data);
  } else {
    map.addSource(SOURCE, {
      type: "geojson",
      data,
      cluster: true,
      clusterRadius: 50,
      clusterMaxZoom: 14,
    });
  }

  if (!map.getLayer(L_CLUSTER)) {
    map.addLayer({
      id: L_CLUSTER,
      type: "circle",
      source: SOURCE,
      filter: ["has", "point_count"],
      paint: {
        "circle-color": "#22c55e",
        "circle-opacity": 0.85,
        "circle-radius": ["step", ["get", "point_count"], 14, 25, 18, 100, 24],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#111",
      },
    });
  }

  if (!map.getLayer(L_POINT)) {
    map.addLayer({
      id: L_POINT,
      type: "circle",
      source: SOURCE,
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-radius": 6,
        "circle-color": "#4ade80",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#111",
      },
    });
  }

  if (!map.getLayer(L_COUNT)) {
    try {
      map.addLayer({
        id: L_COUNT,
        type: "symbol",
        source: SOURCE,
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-size": 12,
        },
        paint: { "text-color": "#fff" },
      });
    } catch (e) {
      console.warn("Cluster-Zahlen nicht verfügbar:", e);
    }
  }

  if (bound.has(map)) return;
  bound.add(map);

  // Cluster-Klick: hineinzoomen
  map.on("click", L_CLUSTER, async (e: any) => {
    const f = e.features?.[0];
    if (!f) return;
    const zoom = await map.getSource(SOURCE).getClusterExpansionZoom(f.properties.cluster_id);
    map.easeTo({ center: f.geometry.coordinates, zoom });
  });

  // Einzelpunkt-Klick: Popup ohne innerHTML (kein XSS durch Site-Namen)
  map.on("click", L_POINT, (e: any) => {
    const f = e.features?.[0];
    if (!f) return;
    const p = f.properties || {};

    const card = document.createElement("div");
    card.className = "site-popup-card";

    const label = document.createElement("div");
    label.className = "site-popup-label";
    label.textContent = "Standort";

    const name = document.createElement("div");
    name.className = "site-popup-name";
    name.textContent = p.name ?? "Unbenannter Standort";

    const farmingSystem = document.createElement("div");
    farmingSystem.className = "site-popup-detail";
    farmingSystem.textContent = p.farming_system_name ?? "Kein Betriebssystem angegeben";

    card.append(label, name, farmingSystem);

    new maplibregl.Popup({ className: "site-popup", closeButton: true, maxWidth: "280px" })
      .setLngLat(e.lngLat)
      .setDOMContent(card)
      .addTo(map);
  });

  for (const id of [L_CLUSTER, L_POINT]) {
    map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", id, () => (map.getCanvas().style.cursor = ""));
  }
}

// Führt fn aus, sobald der Style geladen ist (auch nach Basemap-Wechsel)
export function whenStyleReady(map: any, fn: () => void) {
  if (map.isStyleLoaded()) {
    fn();
    return;
  }
  const onReady = () => {
    if (!map.isStyleLoaded()) return;
    map.off("styledata", onReady);
    map.off("idle", onReady);
    fn();
  };
  map.on("styledata", onReady);
  map.on("idle", onReady);
}

export function showSites(map: any, data: any) {
  whenStyleReady(map, () => ensureSitesLayer(map, data));
}

export function bindSitesLayer(map: maplibregl.Map, getData: () => GeoJSON.GeoJSON) {
  const ensure = () => {
    if (!map.isStyleLoaded()) return;
    if (map.getSource(SOURCE) && map.getLayer(L_POINT)) return;
    ensureSitesLayer(map, getData());
  };

  map.on("styledata", ensure);
  map.on("idle", ensure);
  ensure();

  return () => {
    map.off("styledata", ensure);
    map.off("idle", ensure);
  };
}

export function refreshSites(map: maplibregl.Map, data: GeoJSON.GeoJSON) {
  const source = map.getSource(SOURCE) as maplibregl.GeoJSONSource | undefined;
  if (source) source.setData(data);
  else if (map.isStyleLoaded()) ensureSitesLayer(map, data);
}