export const ALPS_INSTALL = {
  cli: {
    base: "make build",
    examples: [
      {
        label: "First time setup (build & start)",
        command: "make build",
      },
      {
        label: "Run migrations",
        command: "make migrate",
      },
      {
        label: "Create superuser",
        command: "make superuser",
      },
      {
        label: "Create a project category (Admin)",
        command:
          "# http://localhost:8000/admin/\n# Projects → Project categories → Add (at least one)",
      },
      {
        label: "Start (no rebuild)",
        command: "make up",
      },
      {
        label: "View logs",
        command: "make logs",
      },
      {
        label: "Stop",
        command: "make down",
      },
    ],
  },
  note: {
    en: "Uses docker-compose with backend/.env and frontend/.env. Full stack: Next.js + Django + PostgreSQL/PostGIS. Requires Docker & Docker Compose. After the first start, create at least one project category in Django Admin; otherwise the project form has no category to select.",
    de: "Nutzt docker-compose mit backend/.env und frontend/.env. Stack: Next.js + Django + PostgreSQL/PostGIS. Benötigt Docker & Docker Compose. Nach dem ersten Start mindestens eine Projektkategorie im Django-Admin anlegen; sonst bleibt die Kategorie im Projektformular leer.",
  },
};