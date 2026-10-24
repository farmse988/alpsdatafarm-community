export const BODENKARTE_LAYERS = [
  { key: "typengruppe", label: "Bodentypengruppe", url: "https://bodenkarte.at/styles/typengruppe.json" },
  { key: "bodentyp", label: "Bodentyp", url: "https://bodenkarte.at/styles/bodentyp.json" },
  { key: "humuswert", label: "Humusgehalt", url: "https://bodenkarte.at/styles/humuswert.json" },
  { key: "bodenreaktion", label: "Bodenreaktion", url: "https://bodenkarte.at/styles/bodenreaktion.json" },
  { key: "ackerwert", label: "Ackerland", url: "https://bodenkarte.at/styles/ackerwert.json" },
  { key: "gruenlandwert", label: "Grünland", url: "https://bodenkarte.at/styles/gruenlandwert.json" },
  { key: "gruendigkeit", label: "Gründigkeit", url: "https://bodenkarte.at/styles/gruendigkeit.json" },
];

export type BodenLayerKey = keyof typeof BODENKARTE_LAYERS;