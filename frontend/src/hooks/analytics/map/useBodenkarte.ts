import maplibregl from "maplibre-gl";

const SOURCE_ID = "bodenkarte";
const LAYER_PREFIX = "boden-";

export function useBodenkarte(map: maplibregl.Map | null) {

  const remove = () => {
    if (!map) return;

    const layers = map.getStyle()?.layers || [];

    layers.forEach((l) => {
      if (l.id.startsWith(LAYER_PREFIX)) {
        if (map.getLayer(l.id)) map.removeLayer(l.id);
      }
    });

    if (map.getSource(SOURCE_ID)) {
      map.removeSource(SOURCE_ID);
    }
  };

  const enable = async (styleUrl: string) => {
    if (!map) return [];

    remove();

    const style = await fetch(styleUrl).then((r) => r.json());

    if (!map.loaded()) {
      await new Promise((r) => map.once("load", r));
    }

    map.addSource(SOURCE_ID, {
      type: "vector",
      tiles: [
        "https://bodenkarte.at/data/bodenkarte-tiles/{z}/{x}/{y}.pbf",
      ],
      minzoom: 0,
      maxzoom: 14,
    });
    const legend: { label: string; color: string }[] = [];

    style.layers?.forEach((layer: any, i: number) => {
      if (!layer["source-layer"]) return;

      // Safely extract a usable color.
      let color =
        layer.paint?.["fill-color"] ||
        layer.paint?.["line-color"] ||
        null;

      // Skip if no usable color is available.
      if (!color || typeof color !== "string") return;

      // Preserve a usable label for the legend.
      const label =
        layer.id ||
        layer["source-layer"] ||
        `Layer ${i}`;

      legend.push({
        label,
        color,
      });

      map.addLayer({
        ...layer,
        id: `${LAYER_PREFIX}-${i}`,
        source: SOURCE_ID,
      });
    });

    return legend;
  };

  const toggle = async (url: string | null) => {
    if (!url) {
      remove();
      return [];
    }

    return await enable(url);
  };

  return { enable, remove, toggle };
}