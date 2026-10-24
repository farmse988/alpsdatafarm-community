export const sitesWorkflowText = {
  en: {
    title: "Sites Workflow",
    subtitle: "Create geospatial sampling locations",

    stepper: {
      step1: "Basic Info",
      step2: "Location",
      step3: "Review",
    },

    form: {
      name: "Site Name (e.g. Field North 1)",
      farmingSystem: "Select Farming System",
      continue: "Continue → Location",
      back: "← Back",
      review: "Continue → Review",
      create: "Create Site",
      creating: "Creating...",
    },

    map: {
      selected: "Selected:",
      click: "Click on map",
    },

    success: {
      title: "✓ Site created successfully",
      subtitle: "What do you want to do next?",
      addAnother: "+ Add another site",
      goSampling: "Go to Sampling step →",
      backProject: "Back to Project",
    },
  },

  de: {
    title: "Standorte Workflow",
    subtitle: "Geografische Probenstandorte erstellen",

    stepper: {
      step1: "Basisdaten",
      step2: "Standort",
      step3: "Überprüfung",
    },

    form: {
      name: "Standortname (z. B. Feld Nord 1)",
      farmingSystem: "Bewirtschaftungssystem wählen",
      continue: "Weiter → Standort",
      back: "← Zurück",
      review: "Weiter → Prüfung",
      create: "Standort erstellen",
      creating: "Wird erstellt...",
    },

    map: {
      selected: "Ausgewählt:",
      click: "Auf Karte klicken",
    },

    success: {
      title: "✓ Standort erfolgreich erstellt",
      subtitle: "Was möchtest du als Nächstes tun?",
      addAnother: "+ Weiteren Standort erstellen",
      goSampling: "Weiter zu Probenahme →",
      backProject: "Zurück zum Projekt",
    },
  },
} as const;