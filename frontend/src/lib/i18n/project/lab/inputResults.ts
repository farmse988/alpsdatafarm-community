export const inputResultsText = {
  en: {
    title: "Input Results",
    subtitle: "Enter the measurement data",

    fields: {
      raw: "Raw Data",
      final: "Final Data",
      date: "Measurement Date",
      comment: "Comment",
    },

    placeholders: {
      raw: "e.g. 12.4",
      final: "e.g. 11.8",
      date: "Select date...",
      comment: "Optional notes about this measurement...",
    },

    labels: {
      required: "*",
    },

    actions: {
      back: "Back",
      next: "Next",
    },

    dateFormat: {
      locale: "en-US",
    },
  },

  de: {
    title: "Ergebnisse eingeben",
    subtitle: "Messdaten erfassen",

    fields: {
      raw: "Rohdaten",
      final: "Endwert",
      date: "Messdatum",
      comment: "Kommentar",
    },

    placeholders: {
      raw: "z.B. 12.4",
      final: "z.B. 11.8",
      date: "Datum auswählen...",
      comment: "Optionale Notizen zur Messung...",
    },

    labels: {
      required: "*",
    },

    dateFormat: {
      locale: "de-AT",
    },

    actions: {
      back: "Zurück",
      next: "Weiter",
    },
  },
} as const;