// src/lib/i18n/landing/features_translation.ts

export type FeatureItem = {
  title: string;
  description: string;
  tag: string;
};

export type FeaturesTranslations = {
  label: string;
  title: string;
  subtitle: string;
  features: FeatureItem[];
  bottomText: string;
};

export const featuresTranslations: Record<string, FeaturesTranslations> = {
  en: {
    label: "Platform Capabilities",
    title: "Infrastructure for connected agricultural data",
    subtitle:
      "AlpsDataFarm provides a standardized data layer for agriculture and environmental systems. Built for interoperability, collaboration and modern data workflows.",

    features: [
      {
        title: "Geospatial Data Layer",
        description:
          "Structured storage and visualization of soil, environmental and operational data through standardized geospatial formats.",
        tag: "GIS + PostGIS",
      },
      {
        title: "Standardized Data Ingestion",
        description:
          "Import lab results, field data, APIs and external sources into a unified structured data model.",
        tag: "Data Pipelines",
      },
      {
        title: "Open API Architecture",
        description:
          "Connect external tools, platforms and research systems through a consistent API layer.",
        tag: "API First",
      },
      {
        title: "Collaboration & Multi-Tenant Sharing",
        description:
          "Secure data sharing between farms, institutions and researchers through multi-tenant structures.",
        tag: "Collaboration",
      },
      {
        title: "Research Workflows (R / Python)",
        description:
          "Run reproducible analysis workflows via API-connected R and Python environments for research and applied science.",
        tag: "Scientific Workflows",
      },
      {
        title: "Operational Data Distribution",
        description:
          "Provide structured agricultural data access for farmers and institutions to reduce administrative overhead.",
        tag: "Data Access",
      },
    ],

    bottomText:
      "Built for interoperability, data standardization and connected agricultural systems",
  },

  de: {
    label: "Plattformfunktionen",
    title: "Infrastruktur für vernetzte Agrardaten",
    subtitle:
      "AlpsDataFarm stellt eine standardisierte Datenebene für Landwirtschaft und Umwelt bereit. Entwickelt für Interoperabilität, Zusammenarbeit und moderne Datenprozesse.",

    features: [
      {
        title: "Geodaten-Schicht",
        description:
          "Strukturierte Speicherung und Visualisierung von Boden-, Umwelt- und Betriebsdaten in standardisierten Geodatenformaten.",
        tag: "GIS + PostGIS",
      },
      {
        title: "Standardisierte Datenintegration",
        description:
          "Import von Laborwerten, Felddaten, APIs und externen Quellen in ein einheitliches Datenmodell.",
        tag: "Data Pipelines",
      },
      {
        title: "Offene API-Architektur",
        description:
          "Anbindung externer Tools, Plattformen und Forschungssysteme über eine konsistente API-Schicht.",
        tag: "API First",
      },
      {
        title: "Kollaboration & Multi-Tenant Sharing",
        description:
          "Sichere Datenfreigabe zwischen Betrieben, Institutionen und Forschung über Multi-Tenant-Strukturen.",
        tag: "Collaboration",
      },
      {
        title: "Research Workflows (R / Python)",
        description:
          "Reproduzierbare Analysen über R- und Python-Umgebungen via API für Forschung und Praxis.",
        tag: "Scientific Workflows",
      },
      {
        title: "Datenbereitstellung für Betriebe",
        description:
          "Strukturierter Zugriff auf Agrardaten zur Reduktion von Bürokratie und administrativem Aufwand.",
        tag: "Data Access",
      },
    ],

    bottomText:
      "Entwickelt für Interoperabilität, Datenstandardisierung und vernetzte Agrarsysteme",
  },
};