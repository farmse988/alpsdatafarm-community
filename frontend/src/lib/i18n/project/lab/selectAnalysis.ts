export const selectAnalysisText = {
  en: {
    title: "Select Analysis",
    subtitle: "Choose how the sample will be analyzed",

    actions: {
      add: "Add new analysis type",
      save: "Save",
      cancel: "Cancel",
      back: "Back",
      next: "Next",
      saveDevice: "Save Device",
      addDevice: "Add new lab device",
    },

    form: {
      title: "Create new analysis type",
      name: "Analysis name",
      method: "Method",
      unit: "Unit",
      lab: "Select Lab",
      public: "Public analysis",
    },

    device: {
      title: "New lab device",
      name: "Device name",
      location: "Location",
      public: "Public device",
    },

    fallback: {
      selectLab: "Select Lab",
    },
  },

  de: {
    title: "Analyse auswählen",
    subtitle: "Wähle wie die Probe analysiert wird",

    actions: {
      add: "Neue Analyse hinzufügen",
      save: "Speichern",
      cancel: "Abbrechen",
      back: "Zurück",
      next: "Weiter",
      saveDevice: "Gerät speichern",
      addDevice: "Neues Laborgerät",
    },

    form: {
      title: "Neue Analyse erstellen",
      name: "Analyse Name",
      method: "Methode",
      unit: "Einheit",
      lab: "Labor auswählen",
      public: "Öffentliche Analyse",
    },

    device: {
      title: "Neues Laborgerät",
      name: "Gerätename",
      location: "Standort",
      public: "Öffentliches Gerät",
    },

    fallback: {
      selectLab: "Labor auswählen",
    },
  },
} as const;