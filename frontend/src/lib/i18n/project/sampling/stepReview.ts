export const stepReviewText = {
  en: {
    summary: {
      site: "Site",
      depth: "Depth",
      type: "Type",
      date: "Date",
      labId: "Lab ID",
      comment: "Comment",
    },

    depthFormat: (label: string, from: number, to: number) =>
      `${label} (${from}-${to} cm)`,

    fallback: "—",

    actions: {
      back: "Back",
      submit: "Create Sample",
    },
  },

  de: {
    summary: {
      site: "Standort",
      depth: "Tiefe",
      type: "Typ",
      date: "Datum",
      labId: "Labor ID",
      comment: "Kommentar",
    },

    depthFormat: (label: string, from: number, to: number) =>
      `${label} (${from}-${to} cm)`,

    fallback: "—",

    actions: {
      back: "Zurück",
      submit: "Probe erstellen",
    },
  },
} as const;