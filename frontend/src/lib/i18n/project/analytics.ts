export const analyticsText = {
  en: {
    title: "Project Analytics",
    subtitle: "Select a dataset to explore",

    loading: "Loading analytics...",

    sites: "Sites",
    sitesLabel: "sites →",
    sitesDesc:
      "View all geospatial field locations and farming systems",

    samples: "Samples",
    samplesLabel: "samples →",
    samplesDesc:
      "Soil samples, depths, lab IDs & field tracking",

    lab: "Lab analyses",
    labLabel: "Open →",
    labDesc: "View and edit laboratory analysis results",
  },

  de: {
    title: "Projektanalyse",
    subtitle: "Datensatz auswählen",

    loading: "Lade Analyse...",

    sites: "Standorte",
    sitesLabel: "Standorte →",
    sitesDesc:
      "Alle geospatialen Felddaten und Bewirtschaftungssysteme",

    samples: "Proben",
    samplesLabel: "Proben →",
    samplesDesc:
      "Bodenproben, Tiefen, Labor-IDs & Feldtracking",

    lab: "Laboranalysen",
    labLabel: "Öffnen →",
    labDesc: "Laborergebnisse ansehen und bearbeiten",
  },
} as const;

export type Lang = keyof typeof analyticsText;