import maplibregl from "maplibre-gl";

let clickBound = false;

export function addInvekosLayer(map: any, data: any) {
    if (!map) return;

    const source = map.getSource("invekos");

    // update only
    if (source) {
        source.setData(data);
        return;
    }

    // SOURCE
    map.addSource("invekos", {
        type: "geojson",
        data,
    });

    // FILL
    map.addLayer({
        id: "invekos-fill",
        type: "fill",
        source: "invekos",
        paint: {
            "fill-color": "#1d4ed8",
            "fill-opacity": 0.25,
        },
    });

    // OUTLINE
    map.addLayer({
        id: "invekos-line",
        type: "line",
        source: "invekos",
        paint: {
            "line-color": "#1d4ed8",
            "line-width": 1.5,
        },
    });

    // Bind events only once.
    if (!clickBound) {
        clickBound = true;

        map.on("click", "invekos-fill", (e: any) => {
            const f = e.features?.[0];
            if (!f) return;

            const p = f.properties || {};

            const nutzung =
                p?.snar_bezeichnung ||
                p?.nutzung ||
                "Unbekannt";

            const flaeche =
                p?.sl_flaeche_brutto_ha ||
                p?.flaeche_ha ||
                p?.area ||
                "-";

            new maplibregl.Popup({
                closeButton: true,
                closeOnClick: true,
                className: "invekos-popup",
            })
                .setLngLat(e.lngLat)
               .setHTML(`
  <div class="text-xs space-y-1 min-w-[180px]">
    
    <div class="font-semibold text-green-50 flex items-center gap-1">
      🌾 INVEKOS Feldstück Information
    </div>

    <div>
      <span class="text-green-100">Nutzung:</span>
      <span class="font-semibold">${nutzung}</span>
    </div>

    <div>
      <span class="text-green-100">Fläche:</span>
      <span class="font-semibold">${flaeche} ha</span>
    </div>

  </div>
`)
                .addTo(map);
        });

        map.on("mouseenter", "invekos-fill", () => {
            map.getCanvas().style.cursor = "pointer";
        });

        map.on("mouseleave", "invekos-fill", () => {
            map.getCanvas().style.cursor = "";
        });
    }
}