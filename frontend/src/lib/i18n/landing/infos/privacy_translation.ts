export type PrivacyTranslations = {
  label: string;
  title: string;
  subtitle: string;

  sections: {
    dataCollection: string;
    dataCollectionText: string[];

    infrastructure: string;
    infrastructureText: string[];

    api: string;
    apiText: string[];

    contact: string;
    contactText: string;
  };

  footer: {
    updated: string;
    tags: string[];
  };
};

export const privacyTranslations: Record<string, PrivacyTranslations> = {
  en: {
    label: "Privacy & Data",
    title: "Privacy Policy",
    subtitle:
      "⚠️ This is a template. Replace this content with your organization's actual privacy policy before deploying publicly.",

    sections: {
      dataCollection: "Data Collection",
      dataCollectionText: [
        "This platform may process operational and environmental data required for its core functionality.",
        "This includes geospatial data, files, API requests and technical metadata used for system operation.",
        "Replace this section with a description of what data your specific instance collects and processes.",
      ],

      infrastructure: "Infrastructure & Storage",
      infrastructureText: [
        "This platform is self-hosted. All data is stored on infrastructure controlled by the operator of this instance.",
        "Parts of the source code are available on GitHub under the Apache 2.0 license.",
        "Replace this section with details about your specific hosting environment and data storage practices.",
      ],

      api: "API & Integrations",
      apiText: [
        "External tools and systems may integrate via authenticated APIs.",
        "Replace this section with details about your specific API access and integration policies.",
      ],

      contact: "Contact",
      contactText: "For privacy or data questions, contact the operator of this instance:",
    },

    footer: {
      updated: "Last updated • 2026",
      tags: ["Self-Hosted", "Open Source", "Apache 2.0"],
    },
  },

  de: {
    label: "Datenschutz & Daten",
    title: "Datenschutzerklärung",
    subtitle:
      "⚠️ Dies ist eine Vorlage. Ersetzen Sie diesen Inhalt durch die tatsächliche Datenschutzerklärung Ihrer Organisation, bevor Sie diese Instanz öffentlich betreiben.",

    sections: {
      dataCollection: "Datenerhebung",
      dataCollectionText: [
        "Diese Plattform verarbeitet betriebliche und systemrelevante Daten zur Bereitstellung ihrer Funktionen.",
        "Dazu gehören Geodaten, Dateien, API-Anfragen und technische Metadaten.",
        "Ersetzen Sie diesen Abschnitt durch eine Beschreibung der Daten, die Ihre spezifische Instanz erhebt und verarbeitet.",
      ],

      infrastructure: "Infrastruktur & Speicherung",
      infrastructureText: [
        "Diese Plattform wird selbst gehostet. Alle Daten werden auf Infrastruktur gespeichert, die vom Betreiber dieser Instanz kontrolliert wird.",
        "Teile des Quellcodes sind auf GitHub unter der Apache-2.0-Lizenz verfügbar.",
        "Ersetzen Sie diesen Abschnitt durch Angaben zu Ihrer konkreten Hosting-Umgebung und Datenspeicherung.",
      ],

      api: "API & Integrationen",
      apiText: [
        "Externe Systeme können über APIs integriert werden.",
        "Ersetzen Sie diesen Abschnitt durch Angaben zu Ihren spezifischen API-Zugangs- und Integrationsrichtlinien.",
      ],

      contact: "Kontakt",
      contactText: "Für Datenschutzanfragen wenden Sie sich an den Betreiber dieser Instanz:",
    },

    footer: {
      updated: "Letzte Aktualisierung • 2026",
      tags: ["Self-Hosted", "Open Source", "Apache 2.0"],
    },
  },
};