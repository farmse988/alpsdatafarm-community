export const samplesText = {
  en: {
    title: "Field Samples",
    filterAll: "All Sites",
    filterLabel: "Filter by Site",
    sample: "Sample",
    export: "Download QR PDF",
    exportDesc: "Export all sample QR codes as printable PDF",
    site: "Site",
    depth: "Depth",
  },
  de: {
    title: "Feldproben",
    filterAll: "Alle Standorte",
    filterLabel: "Nach Standort filtern",
    sample: "Probe",
    export: "QR PDF herunterladen",
    exportDesc: "Alle QR-Codes als druckbares PDF exportieren",
    site: "Standort",
    depth: "Tiefe",
  },
} as const;

export type SamplesLang = keyof typeof samplesText;