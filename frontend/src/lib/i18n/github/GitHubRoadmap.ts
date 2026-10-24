export type Lang = "en" | "de";

export type RoadmapItem = {
    id: string;
    phase: string;
    colorClass: string;
    badgeClass: string;
    dotClass: string;
    status: {
        en: string;
        de: string;
    };
    items: {
        en: string[];
        de: string[];
    };
};

export const GitHubRoadmap: RoadmapItem[] = [
    {
        id: "v01",
        phase: "v0.1 — Available",
        colorClass: "border-emerald-800/60 bg-emerald-950/20",
        badgeClass: "bg-emerald-900/60 text-emerald-300 border border-emerald-700/50",
        dotClass: "bg-emerald-400",
        status: {
            en: "Available in this repository",
            de: "In diesem Repository verfügbar",
        },
        items: {
            en: [
                "User accounts, project categories, project access and sharing",
                "Sites, farming systems and interactive maps with INVEKOS/Bodenkarte layers",
                "Soil sampling workflows with sample types, depth levels and images",
                "Laboratory devices, analysis types and measurement results",
                "Project dashboards, analytics and project-scoped JSON / CSV / XLSX exports",
                "Export snapshots with SHA-256 verification",
                "Cookie-based JWT REST API, in-app API guides and Jupyter examples",
                "Self-hostable Next.js, Django and PostgreSQL/PostGIS stack via Docker Compose",
                "GitHub Actions CI for backend tests on PostGIS and the frontend production build",
            ],
            de: [
                "Benutzerkonten, Projektkategorien, Projektzugriff und Freigaben",
                "Standorte, Anbausysteme und interaktive Karten mit INVEKOS-/Bodenkarte-Ebenen",
                "Bodenproben-Workflows mit Probentypen, Tiefenstufen und Bildern",
                "Laborgeräte, Analysetypen und Messergebnisse",
                "Projekt-Dashboards, Analytics und projektbezogene JSON-/CSV-/XLSX-Exporte",
                "Export-Snapshots mit SHA-256-Prüfung",
                "Cookie-basierte JWT-REST-API, API-Anleitungen und Jupyter-Beispiele in der App",
                "Mit Docker Compose selbst hostbarer Next.js-, Django- und PostgreSQL-/PostGIS-Stack",
                "GitHub-Actions-CI für Backend-Tests mit PostGIS und den Frontend-Produktionsbuild",
            ],
        },
    },
    {
        id: "v02",
        phase: "v0.2 — Hardening",
        colorClass: "border-amber-800/60 bg-amber-950/20",
        badgeClass: "bg-amber-900/60 text-amber-300 border border-amber-700/50",
        dotClass: "bg-amber-400",
        status: {
            en: "Planned",
            de: "Geplant",
        },
        items: {
            en: [
                "Harden the API and expand permission and export tests",
                "Improve filtering, search and input validation",
                "Align and expand API documentation",
            ],
            de: [
                "API-Härtung sowie mehr Berechtigungs- und Exporttests",
                "Filter, Suche und Eingabevalidierung verbessern",
                "API-Dokumentation abstimmen und erweitern",
            ],
        },
    },
    {
        id: "v10",
        phase: "v1.0 — Stable release",
        colorClass: "border-neutral-700/40 bg-neutral-900/20",
        badgeClass: "bg-neutral-800/60 text-neutral-400 border border-neutral-700/50",
        dotClass: "bg-neutral-500",
        status: {
            en: "Planned",
            de: "Geplant",
        },
        items: {
            en: [
                "Publish a stable version tag",
                "Archive a release and publish its DOI",
                "Publish evaluation scripts",
            ],
            de: [
                "Ein stabiles Versions-Tag veröffentlichen",
                "Ein Release archivieren und den DOI veröffentlichen",
                "Evaluierungsskripte veröffentlichen",
            ],
        },
    },
];