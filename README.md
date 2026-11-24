<div align="center">

<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="24" height="24" rx="6" fill="#14532d" fill-opacity="0.3"/>
  <rect width="24" height="24" rx="6" stroke="#22c55e" stroke-opacity="0.2" stroke-width="0.5"/>
  <path d="M3 19L9 10L12 14" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 19L16 7L21 19" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 19H21" stroke="#4ade80" stroke-width="1.5" stroke-opacity="0.35" stroke-linecap="round"/>
</svg>

# AlpsDataFarm Community

**Self-hosted research data infrastructure for soil sampling, laboratory analyses, and geospatial workflows**

[![License](https://img.shields.io/badge/License-Apache_2.0-green.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-6.x-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostGIS](https://img.shields.io/badge/PostgreSQL%20%2B%20PostGIS-15-4169E1?logo=postgresql&logoColor=white)](https://postgis.net/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![MapLibre](https://img.shields.io/badge/MapLibre_GL_JS-5.x-396CB2)](https://maplibre.org/)

[Software availability](#software-availability) · [Quick start](#quick-start) · [API](#http-api-v1) · [Citation](#citation) · [Website](https://alpsdatafarm.com)

</div>

---

## Table of contents

- [Overview](#overview)
- [Scope and intended use](#scope-and-intended-use)
- [What is in this repository](#what-is-in-this-repository)
- [Data model](#data-model)
- [Tech stack](#tech-stack)
- [Software availability](#software-availability)
- [Quick start](#quick-start)
- [Configuration and white-label branding](#configuration-and-white-label-branding)
- [Architecture](#architecture)
- [HTTP API (v1)](#http-api-v1)
- [Reproducible exports and snapshots](#reproducible-exports-and-snapshots)
- [Testing](#testing)
- [Security notes](#security-notes)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Citation](#citation)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**AlpsDataFarm Community** is the open-source core of [AlpsDataFarm](https://alpsdatafarm.com). It is a project-centred platform that links

**projects → sites → field samples → laboratory analyses**

and exposes this data through a cookie-based JWT REST API and a Next.js web interface. Spatial data is stored in PostgreSQL/PostGIS and displayed on interactive MapLibre maps.

The software is a **data management and data-provenance layer**. It structures field and laboratory observations so that they can be queried, exported as analysis-ready tables, and used as input to external modelling and statistical tools (e.g. R, Python/Jupyter). It does **not** itself implement environmental simulation or predictive models.

The full stack can be self-hosted with Docker Compose, and instances can be re-branded through environment variables.

---

## Scope and intended use

| Intended for | Not intended for |
| --- | --- |
| Structured storage of soil sampling campaigns and laboratory results | Process-based or statistical modelling (use the exported data in external tools) |
| Multi-site, multi-project research data collection | Real-time sensor ingestion or remote-sensing processing |
| Project-scoped, versionable exports for downstream analysis | A certified laboratory information management system (LIMS) |
| Teaching, small research groups, institutional self-hosting | Unmodified public internet deployment without a security review (see [Security notes](#security-notes)) |

Typical user groups: soil science and agronomy research groups, environmental monitoring projects, and geotechnical or site-investigation teams that need a shared, queryable data store.

---

## What is in this repository

| Included | Not included (hosted / commercial) |
| --- | --- |
| Projects, project categories, access control | AI agent / tool-calling interface |
| Sites and farming systems | QR-based site and sample tracking |
| Soil sampling (depths, sample types, samples, images) | Managed multi-tenant SaaS operations |
| Laboratory devices, analysis types, analyses | Automated report generation (hosted offering) |
| Analytics export (`JSON` / `CSV` / `XLSX`), project-scoped | — |
| Export snapshots with SHA-256 verification | — |
| Interactive maps (MapLibre GL JS) | — |
| Next.js UI, in-app documentation, Connect / Jupyter snippets | — |
| Cookie-based JWT authentication, REST API | — |
| Docker Compose setup and `Makefile` | — |

Open-core Django modules: `core`, `projects`, `geo`, `sampling`, `lab`, `analytics_core`.

---

## Data model

```
Project (category, members / access)
 └── Site (geometry, farming system)
      └── Sample (depth, sample type, images)
           └── Lab analysis (device, analysis type, value)
```

Spatial fields use PostGIS geometries; coordinates and reference systems are stored with the site. Users are responsible for entering coordinates in the reference system expected by the application (see in-app documentation).

<!-- TODO before submission: add a figure of the ER diagram (e.g. docs/figures/er-diagram.svg) and confirm the CRS convention (e.g. EPSG:4326) here. -->

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| API | Python 3.12, Django 6, Django REST Framework, SimpleJWT (HttpOnly cookies) |
| Database | PostgreSQL 15 + PostGIS |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, MapLibre GL JS 5, Recharts |
| Operations | Docker, Docker Compose, Make |

---

## Software availability

<!-- Structure follows the "Software and/or data availability" section commonly requested by Environmental Modelling & Software. Fill in the TODO items before submission. -->

| Item | Details |
| --- | --- |
| **Name** | AlpsDataFarm Community |
| **Developers** | AlpsDataFarm contributors |
| **Contact** | poly4at@gmail.com |
| **First release** | TODO (year of first tagged release) |
| **Current version** | v 1.0.0 (see [Roadmap](#roadmap)) |
| **Programming languages** | Python 3.12, TypeScript |
| **Software required** | Docker and Docker Compose, Git; Make (recommended) |
| **Source code** | https://github.com/farmse988/alpsdatafarm-community |
| **Licence** | Apache License 2.0 |
| **Archived release (DOI)** | TODO (Zenodo DOI after first tagged release) |
| **Documentation** | This README and in-app pages `/docs`, `/connect`, `/connect/api`, `/connect/jupyter` |

---

## Quick start

### Prerequisites

- Docker and Docker Compose
- Git
- Make (recommended)

### 1. Clone

```bash
git clone https://github.com/farmse988/alpsdatafarm-community.git
cd alpsdatafarm-community
```

### 2. Configure environment files

The project uses **two separate `.env` files**: one for the backend/database, one for the frontend.

```bash
cp backend/env.example backend/.env
cp frontend/env.example frontend/.env
```

Both `.env` files are gitignored. Never commit real credentials.

Minimum `backend/.env`:

```dotenv
DB_NAME=alpsdatafarm
DB_USER=alps
DB_PASSWORD=change-me
DB_HOST=db
DB_PORT=5432
SECRET_KEY=generate-a-long-random-string
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,backend
FRONTEND_URL=http://localhost:3000
```

Minimum `frontend/.env`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_INSTANCE_NAME=Your Data Platform
NEXT_PUBLIC_INSTANCE_TAGLINE=Self-hosted soil and geospatial research data
```

> `NEXT_PUBLIC_*` variables are applied at **build time**. After changing them, run `make build` again; a restart is not sufficient.
>
> For anything other than local testing, set `DEBUG=False`, use a long random `SECRET_KEY`, and restrict `ALLOWED_HOSTS`.

### 3. Build, migrate, create an admin user

```bash
make build
make migrate
make superuser
```

### 4. First-time setup in Django Admin

Project categories (and, depending on your workflow, farming systems) must exist before projects can be created in the UI. Without at least one category the project form is empty.

1. Open http://localhost:8000/admin/
2. Log in with the superuser account
3. Go to **Projects → Project categories → Add** and create at least one category (e.g. "Agriculture", "Soil Research", "Environmental")

### 5. Open the stack

| Service | URL |
| --- | --- |
| Application | http://localhost:3000 |
| API landing page | http://localhost:8000/api/ |
| API v1 root (discovery) | http://localhost:8000/api/v1/ |
| Django Admin | http://localhost:8000/admin/ |

### Make targets

```bash
make up          # start without rebuilding
make build       # build images and start
make rebuild     # no-cache rebuild and start
make down        # stop containers
make logs        # follow logs
make restart     # restart services
make migrate     # apply database migrations
make superuser   # create Django superuser
make test        # run pytest in the backend container
make coverage    # coverage run, report, and XML
```

---

## Configuration and white-label branding

To run an instance under your own organisation's name without changing code, set in `frontend/.env`:

```dotenv
NEXT_PUBLIC_INSTANCE_NAME=Your Organization
NEXT_PUBLIC_INSTANCE_TAGLINE=Your tagline
```

These values appear in the header, footer, page title, and browser tab. Rebuild with `make build`. A short credit ("Powered by AlpsDataFarm — Open Source") remains in the footer.

---

## Architecture

```
Clients (browser UI · R / Python · curl)
              │  cookie-based JWT
              ▼
     Django REST Framework  /api/v1/
       core · projects · geo · sampling · lab · analytics_core
              │
              ▼
        PostgreSQL + PostGIS
              │
              ▼
   GET /analytics/export/?project=<id>
   JSON · CSV · XLSX  (project-scoped)
              │
              ▼
   Snapshots: store n_rows + SHA-256
   POST .../snapshots/{id}/verify/  →  compare with live export
```

The Next.js frontend consumes the same REST API as external scripts; there is no separate private interface.

---

## HTTP API (v1)

Base URL: `http://localhost:8000/api/v1/`

Authentication uses **HttpOnly cookies**. Login sets `access` and `refresh` cookies. Browser clients must send credentials (`credentials: "include"`); scripted clients should use a cookie jar (examples under **Connect** in the UI).

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/login/` | Log in (sets cookies) |
| `POST` | `/auth/refresh/` | Refresh access cookie |
| `POST` | `/auth/logout/` | Clear cookies |
| `GET` | `/auth/me/` | Current user and profile |
| `GET` `POST` | `/projects/` | Projects |
| `GET` | `/project-categories/` | Project categories |
| `GET` `POST` | `/sites/` | Sites (`GET` supports optional `?project=<id>` and `?bbox=<west>,<south>,<east>,<north>`) |
| `GET` `POST` | `/farming-systems/` | Farming systems |
| `GET` `POST` | `/sampling/samples/` | Field soil samples |
| `GET` `POST` | `/sampling/depths/` | Sample depths |
| `GET` `POST` | `/lab/analyses/` | Laboratory analyses |
| `GET` `POST` | `/lab/types/` | Analysis types |
| `GET` | `/analytics/export/` | Consolidated export (`?project=<id>`, `?format=csv\|xlsx`) |
| `GET` | `/analytics/summary/` | KPI summary |
| `POST` | `/analytics/snapshots/` | Create an export snapshot |
| `POST` | `/analytics/snapshots/{id}/verify/` | Verify live export against stored hash |

`GET /api/v1/` returns a structured discovery document of these modules. Registration, if enabled, depends on your deployment configuration.

The sites endpoint accepts a `bbox` query parameter to return sites within the visible map area. Coordinates are WGS84 longitude/latitude in this order: west, south, east, north. For example, `GET /api/v1/sites/?bbox=13.7,47.5,13.9,47.7&project=1` filters sites in the selected project; bbox results are returned without pagination. Without `bbox`, the endpoint uses its normal pagination.

**Minimal example (Python):**

```python
import requests

s = requests.Session()
s.post("http://localhost:8000/api/v1/auth/login/",
       json={"username": "<user>", "password": "<password>"})  # field names: see /connect/api
r = s.get("http://localhost:8000/api/v1/analytics/export/",
          params={"project": 1, "format": "csv"})
open("export.csv", "wb").write(r.content)
```

More examples (curl, Python, Jupyter) are available in the app under `/connect`.

---

## Reproducible exports and snapshots

The analytics export merges project data (sites, samples, depths, analyses) into one flat analytical table, scoped to a single project.

- **Scope:** exports are limited to the requested project and to what the authenticated user may access.
- **Determinism:** the export is intended to be deterministic for unchanged data (the test suite checks this).
- **Snapshots:** a snapshot stores the row count (`n_rows`) and a SHA-256 hash of the export at a given time. The `verify` endpoint recomputes the live export and compares it to the stored hash, so a dataset used in an analysis or publication can later be checked for changes.

A matching hash shows that the exported table is unchanged; it does not by itself certify the scientific quality of the underlying measurements.

---

## Testing

```bash
make test
make coverage
```

The backend test suite (pytest) covers authentication, project permissions, sampling and lab workflows, export scoping (`?project=`), export determinism, and snapshot creation and verification.

<!-- TODO before submission: add a measured coverage figure and link to a passing CI run. -->

---

## Security notes

- Authentication tokens are stored in HttpOnly cookies. Configure `ALLOWED_HOSTS`, `FRONTEND_URL`, and HTTPS appropriately for any non-local deployment.
- Use `DEBUG=False`, a unique `SECRET_KEY`, and strong database credentials in production.
- Place the stack behind a reverse proxy with TLS when exposing it beyond localhost.
- The software has not undergone an independent security audit.

Please report vulnerabilities privately to contact@alpsdatafarm.com rather than opening a public issue.

---

## Limitations

- Version 0.1: interfaces and data model may change between releases.
- No built-in modelling, interpolation, or statistical analysis; the platform provides curated data for external tools.
- Data quality control relies on user input and project workflows; automated validation is limited.
- No satellite, sensor, or mobile ingestion in this repository.
- Performance with very large datasets has not been systematically benchmarked.
- Hosted features (agent interface, QR tracking, managed operations) are not part of this repository.

---

## Roadmap

Planned items are intentions, not commitments, and may change.

| Stage | Focus |
| --- | --- |
| **v0.1 (current)** | Platform core: projects, sites, sampling, lab analyses, maps, export API, snapshots, CI workflow |
| **v0.2** | Hardening: broader permission and export tests, documentation aligned with `/api/v1`, improved filtering and search, input validation |
| **v1.0** | Stable release: version tag, archived release with DOI, published evaluation scripts |

Ideas under consideration (not scheduled): additional import formats, richer metadata fields, optional remote-sensing layers.

The roadmap of the hosted product is tracked separately.

---

## Citation

If you use this software in academic work, please cite the repository.
Machine-readable metadata is in [`CITATION.cff`](CITATION.cff);
GitHub shows a **Cite this repository** button when that file is on the default branch.

After the archived release is published, prefer the Zenodo DOI listed in
`CITATION.cff` / the GitHub release notes.

---

## Contributing

Contributions are welcome.

```bash
git checkout -b feature/my-change
# develop with make build / make test
git commit -m "feat: describe the change"
git push origin feature/my-change
```

Open a pull request against `main`. Please follow conventional commit messages, add tests for new API behaviour where practical, and do not commit `.env` files, cookie jars, or secrets.

---

## License

```
Copyright 2024–2026 AlpsDataFarm contributors

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
implied. See the License for the specific language governing
permissions and limitations under the License.
```

This repository contains the **open core** only.

---

<div align="center">

Built in Austria 🇦🇹 · [alpsdatafarm.com](https://alpsdatafarm.com) · [docs](https://alpsdatafarm.com/docs)

</div>