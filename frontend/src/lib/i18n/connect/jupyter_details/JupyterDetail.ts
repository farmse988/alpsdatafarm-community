export const jupyterWorkbenchI18n = {
  en: {
    title: "Jupyter Starter Notebook",
    description:
      "Starter notebook examples for your own Jupyter environment. This repository does not include a hosted JupyterHub or kernel.",

    datasetsTitle: "Data available through the API",

    datasets: [
      { label: "Projects", desc: "List accessible projects" },
      { label: "Sites", desc: "Fetch project sites" },
      { label: "Samples", desc: "Fetch field samples" },
      { label: "Lab Data", desc: "Fetch analyses and results" },
    ],

    install: "Installation",

    howItWorksTitle: "How it works",
    steps: [
        "Login via POST /api/v1/auth/login/ (session cookies)",
        "Select an accessible project and fetch its export as JSON, CSV or XLSX",
        "Analyze and visualize locally; write operations require appropriate project permissions",
      ],

    copyAll: "Copy Full Notebook",
    apiDocs: "API Docs →",
    back: "← Back",

    notebookTitle: "Starter Notebook",
    copyInstall: "Copy",  
  },

  de: {
    title: "Jupyter-Starter-Notebook",
    description:
      "Notebook-Beispiele für deine eigene Jupyter-Umgebung. Dieses Repository enthält keinen gehosteten JupyterHub und keinen Kernel.",

    datasetsTitle: "Über die API verfügbare Daten",

    datasets: [
      { label: "Projekte", desc: "Zugängliche Projekte auflisten" },
      { label: "Standorte", desc: "Projektstandorte abrufen" },
      { label: "Proben", desc: "Feldproben abrufen" },
      { label: "Labordaten", desc: "Analysen und Ergebnisse abrufen" },
    ],

    install: "Installation",

    howItWorksTitle: "So funktioniert es",
    steps: [
      "Login über POST /api/v1/auth/login/ (Session-Cookies)",
      "Ein zugängliches Projekt auswählen und Export als JSON, CSV oder XLSX abrufen",
      "Lokal analysieren und visualisieren; Schreibzugriffe benötigen passende Projektberechtigungen",
    ],

    copyAll: "Gesamtes Notebook kopieren",
    apiDocs: "API Docs →",
    back: "← Zurück",

    notebookTitle: "Starter Notebook",
    copyInstall: "Kopieren", 

  },
};