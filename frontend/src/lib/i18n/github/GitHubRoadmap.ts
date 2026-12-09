export type Lang = "en" | "de";

export type RoadmapItem = {
  id: string;
  phase: string;
  colorClass: string;
  badgeClass: string;
  dotClass: string;
  status: { en: string; de: string };
  items: { en: string[]; de: string[] };
};

export const GitHubRoadmap: RoadmapItem[] = [
  {
    id: "v10",
    phase: "v1.0 — Released",
    colorClass: "border-emerald-800/60 bg-emerald-950/20",
    badgeClass:
      "bg-emerald-900/60 text-emerald-300 border border-emerald-700/50",
    dotClass: "bg-emerald-400",
    status: {
      en: "Available in this repository",
      de: "In diesem Repository verfügbar",
    },
    items: {
      en: [
        "User accounts, project categories, project access and sharing",
        "Sites, farming systems and interactive maps (INVEKOS and Bodenkarte overlays loaded by the browser)",
        "Soil sampling workflows with sample types, depth levels and images",
        "Laboratory devices, analysis types and measurement results",
        "Project dashboards, KPI summary and project-scoped JSON / CSV / XLSX exports",
        "Export snapshots with SHA-256 verification against the live export",
        "Cookie-based JWT REST API, in-app API guides and notebook examples",
        "Self-hostable Next.js, Django and PostgreSQL/PostGIS stack via Docker Compose",
        "GitHub Actions CI for backend tests on PostGIS and the frontend production build",
        "Evaluation scripts and archived release (Zenodo)",
      ],
      de: [
        "Benutzerkonten, Projektkategorien, Projektzugriff und Freigaben",
        "Standorte, Anbausysteme und interaktive Karten (INVEKOS- und Bodenkarte-Overlays, vom Browser geladen)",
        "Bodenproben-Workflows mit Probentypen, Tiefenstufen und Bildern",
        "Laborgeräte, Analysetypen und Messergebnisse",
        "Projekt-Dashboards, KPI-Zusammenfassung und projektbezogene JSON-/CSV-/XLSX-Exporte",
        "Export-Snapshots mit SHA-256-Prüfung gegen den aktuellen Export",
        "Cookie-basierte JWT-REST-API, API-Anleitungen und Notebook-Beispiele in der App",
        "Mit Docker Compose selbst hostbarer Next.js-, Django- und PostgreSQL-/PostGIS-Stack",
        "GitHub-Actions-CI für Backend-Tests mit PostGIS und Frontend-Produktionsbuild",
        "Evaluierungsskripte und archiviertes Release (Zenodo)",
      ],
    },
  },
  {
    id: "next",
    phase: "Next — Hardening",
    colorClass: "border-amber-800/60 bg-amber-950/20",
    badgeClass:
      "bg-amber-900/60 text-amber-300 border border-amber-700/50",
    dotClass: "bg-amber-400",
    status: {
      en: "Planned",
      de: "Geplant",
    },
    items: {
      en: [
        "Object storage for binary artefacts (e.g. site photographs, instrument files)",
        "Token rotation or blacklist on logout",
        "Broader permission and export tests",
        "Improved filtering, search and input validation",
        "Aligned and expanded API documentation",
      ],
      de: [
        "Objektspeicher für Binärartefakte (z. B. Standortfotos, Gerätedateien)",
        "Token-Rotation oder Blacklist beim Logout",
        "Breitere Berechtigungs- und Exporttests",
        "Bessere Filter, Suche und Eingabevalidierung",
        "Abgestimmte und erweiterte API-Dokumentation",
      ],
    },
  },
  {
    id: "later",
    phase: "Later — Interoperability and provenance",
    colorClass: "border-neutral-700/40 bg-neutral-900/20",
    badgeClass:
      "bg-neutral-800/60 text-neutral-400 border border-neutral-700/50",
    dotClass: "bg-neutral-500",
    status: {
      en: "Planned",
      de: "Geplant",
    },
    items: {
      en: [
        "Formal mapping to SOSA/SSN and ISO 19156",
        "Richer provenance metadata (creator, timestamps, processing history)",
        "Localisation of changed records during snapshot verification",
        "Validation by independent research groups",
      ],
      de: [
        "Formale Abbildung auf SOSA/SSN und ISO 19156",
        "Reichere Provenienzmetadaten (Ersteller, Zeitstempel, Verarbeitungshistorie)",
        "Lokalisierung geänderter Datensätze bei der Snapshot-Verifikation",
        "Validierung durch unabhängige Forschungsgruppen",
      ],
    },
  },
];