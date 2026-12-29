<div align="center">

<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="24" height="24" rx="6" fill="#14532d" fill-opacity="0.3"/>
  <rect width="24" height="24" rx="6" stroke="#22c55e" stroke-opacity="0.2" stroke-width="0.5"/>
  <path d="M3 19L9 10L12 14" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 19L16 7L21 19" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 19H21" stroke="#4ade80" stroke-width="1.5" stroke-opacity="0.35" stroke-linecap="round"/>
</svg>

# AlpsDataFarm Community

**Self-hostable platform for soil sampling and laboratory data with project-scoped, verifiable analytical exports**

[![License](https://img.shields.io/badge/License-Apache_2.0-green.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-6.x-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostGIS](https://img.shields.io/badge/PostgreSQL%20%2B%20PostGIS-15-4169E1?logo=postgresql&logoColor=white)](https://postgis.net/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![MapLibre](https://img.shields.io/badge/MapLibre_GL_JS-5.x-396CB2)](https://maplibre.org/)

[Software availability](#software-availability) · [Quick start](#quick-start) · [API](#http-api-v1) · [Evaluation scripts](#evaluation-scripts) · [Citation](#citation)

</div>

---

## Table of contents

- [Overview](#overview)
- [Principles](#principles)
- [Scope and intended use](#scope-and-intended-use)
- [What is in this repository](#what-is-in-this-repository)
- [Data model](#data-model)
- [Tech stack](#tech-stack)
- [Software availability](#software-availability)
- [Quick start](#quick-start)
- [Configuration and white-label branding](#configuration-and-white-label-branding)
- [Architecture](#architecture)
- [HTTP API (v1)](#http-api-v1)
- [Analytical exports and snapshots](#analytical-exports-and-snapshots)
- [Evaluation scripts](#evaluation-scripts)
- [Testing](#testing)
- [Security notes](#security-notes)
- [Limitations](#limitations)
- [Planned work](#planned-work)
- [Citation](#citation)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**AlpsDataFarm Community** is the open-source core of AlpsDataFarm. It is a project-centred platform that keeps

**projects → sites → field samples → laboratory analyses**

linked and exposes them through a cookie-based JWT REST API and a Next.js web interface. Spatial data is stored in PostgreSQL/PostGIS and shown on interactive MapLibre maps.

The software is an **operational data management layer**. It structures field and laboratory observations so that they can be queried, exported as project-scoped analysis-ready tables without direct database access, and used as input to external tools (e.g. R, Python/Jupyter). An export can be stored as a **snapshot** with a SHA-256 digest and verified later against the live data.

It does **not** implement environmental simulation or predictive models, and it does not capture full computational provenance (model code, software versions, execution environments).

The full stack can be self-hosted with Docker Compose. Independent installations manage their own users, projects and permissions; there is no federation between instances.

---


## Principles

- **Open and self-hostable.** Apache 2.0, runs from containers, no licence fees.
- **Linked and traceable.** Projects, sites, samples and laboratory results
  stay linked; exports can be identified and verified later.
- **Part of the research community.** Open formats, a citable archived release,
  no dependence on a single instance.
- **Understandable.** Documentation, examples and a documented API instead of
  black boxes.
- **Responsible with data.** Access rights, traceability and integrity come
  before quick shortcuts.
- **Honest about limits.** Evaluation status, limitations and security status
  are documented.
- **Data stay with the data holders.** Visibility and licence describe intent;
  nothing is published automatically.

---

## Scope and intended use

| Intended for | Not intended for |
| --- | --- |
| Structured storage of soil sampling campaigns and laboratory results | Process-based or statistical modelling (use the exported data in external tools) |
| Multi-site, multi-project research data collection | Real-time sensor ingestion or remote-sensing processing |
| Project-scoped exports that can be frozen and verified for downstream analysis | A certified laboratory information management system (LIMS) |
| Teaching, small research groups, institutional self-hosting | Unmodified public internet deployment without a security review (see [Security notes](#security-notes)) |

The platform was evaluated on soil-carbon data only. Use for other domains has not been demonstrated.

---

## What is in this repository

| Included (open-source core) | Not included (hosted beta, outside the evaluated core) |
| --- | --- |
| Projects, project categories, access control | Agent / tool-calling interface |
| Sites and farming systems | QR-based site and sample tracking |
| Soil sampling (depths, sample types, samples, images) | |
| Laboratory devices, analysis types, analyses | |
| Analytical export (`JSON` / `CSV` / `XLSX`), project-scoped | |
| Export snapshots with SHA-256 verification | |
| Interactive maps (MapLibre GL JS) | |
| Next.js UI, in-app documentation, Connect snippets for Python and R | |
| Cookie-based JWT authentication, REST API | |
| Docker Compose setup and `Makefile` | |
| Evaluation scripts in [`analysis/`](analysis/) | |

Django modules of the open core: `core`, `projects`, `geo`, `sampling`, `lab`, `analytics_core`.

The Connect snippets are templates to copy into an external Python or R environment. The application does not run notebooks.

---

## Data model

```
Project (category, members / access)
 └── Site (geometry, farming system)
      └── Sample (depth, sample type, images)
           └── Lab analysis (device, analysis type, value)
```

Spatial fields use PostGIS geometries. Sites store coordinates; the bbox filter of the sites endpoint uses WGS84 longitude/latitude (see [HTTP API](#http-api-v1)).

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

| Item | Details |
| --- | --- |
| **Name** | AlpsDataFarm (community edition) |
| **Developer** | Sebastian Wieser |
| **Contact** | poly4at@gmail.com |
| **First released** | 2026 |
| **Version evaluated in the manuscript** | v1.0.0 |
| **Programming languages** | Python 3.12 (Django, DRF), TypeScript (Next.js) |
| **Software required** | Docker Engine, Docker Compose; Git; Make (recommended) |
| **Source code** | https://github.com/farmse988/alpsdatafarm-community |
| **Licence** | Apache License 2.0 |
| **Archived release (DOI)** | https://doi.org/10.5281/zenodo.XXXXXXX |
| **Documentation** | This README and the in-app pages `/docs`, `/connect`, `/connect/api`, `/connect/jupyter` |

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
make build        # builds the images and starts the stack
make migrate
make superuser
```

### 4. First-time setup in Django Admin

Project categories must exist before projects can be created in the UI. Without at least one category the project form is empty.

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
Runtime: Local development via Docker Compose uses Django’s runserver (source mount, convenient reload). The backend image default (CMD) is Gunicorn (config.wsgi:application) for production-style deployments without the Compose command override.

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
   Snapshots: canonical payload + SHA-256 digest
   POST .../snapshots/{id}/verify/  →  compare with live export
```

The Next.js frontend consumes the same REST API as external scripts; there is no separate private interface. Clients never need direct database access.

---

## HTTP API (v1)

Base URL: `http://localhost:8000/api/v1/`

Authentication uses **HttpOnly cookies**. Login sets `access` and `refresh` cookies. Browser clients must send credentials (`credentials: "include"`); scripted clients should use a cookie jar (examples under **Connect** in the UI). All resources except login (and registration, if enabled) require authentication.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/login/` | Log in with e-mail and password (sets cookies) |
| `POST` | `/auth/refresh/` | Refresh access cookie |
| `POST` | `/auth/logout/` | Clear cookies |
| `GET` | `/auth/me/` | Current user and profile |
| `GET` `POST` | `/projects/` | Projects |
| `GET` | `/project-categories/` | Project categories |
| `GET` `POST` | `/sites/` | Sites (`GET` supports optional `?project=<id>` and `?bbox=<west>,<south>,<east>,<north>`) |
| `GET` `POST` | `/farming-systems/` | Farming systems |
| `GET` `POST` | `/sampling/samples/` | Field soil samples |
| `GET` `POST` | `/sampling/depths/` | Sample depths |
| `GET` `POST` | `/sampling/sample-types/` | Sample types |
| `GET` `POST` | `/sampling/sample-images/` | Sample images |
| `GET` `POST` | `/lab/devices/` | Laboratory devices |
| `GET` `POST` | `/lab/types/` | Analysis types |
| `GET` `POST` | `/lab/analyses/` | Laboratory analyses |
| `GET` | `/analytics/export/` | Consolidated export (`?project=<id>`, `?format=json\|csv\|xlsx`, default `json`) |
| `GET` | `/analytics/summary/` | KPI summary |
| `POST` | `/analytics/snapshots/` | Create an export snapshot |
| `POST` | `/analytics/snapshots/{id}/verify/` | Verify the live export against the stored snapshot |

`GET /api/v1/` returns a structured discovery document of these modules.

The sites endpoint accepts a `bbox` query parameter to return sites within the visible map area. Coordinates are WGS84 longitude/latitude in this order: west, south, east, north. For example, `GET /api/v1/sites/?bbox=13.7,47.5,13.9,47.7&project=1` filters sites in the selected project; bbox results are returned without pagination. Without `bbox`, the endpoint uses its normal pagination.

**Minimal example (Python):**

```python
import requests

BASE = "http://localhost:8000/api/v1"
s = requests.Session()
s.post(f"{BASE}/auth/login/",
       json={"email": "<email>", "password": "<password>"}).raise_for_status()

r = s.get(f"{BASE}/analytics/export/", params={"project": 1, "format": "csv"})
r.raise_for_status()
open("export.csv", "wb").write(r.content)
```

More examples (curl, Python, R) are available in the app under `/connect`.

---

## Analytical exports and snapshots

The analytics export joins project, site, sample and laboratory records into one flat table, scoped to a single project. Each record corresponds to one laboratory analysis (or a sample without analysis). Records are returned in a fixed order.

- **Scope:** exports contain only projects the authenticated user owns, holds an access record for, or is a member of. A project that does not exist or is not accessible returns HTTP 404.
- **Snapshots:** a snapshot stores the canonicalised export payload, the row count, the canonicalisation version (currently `c1`) and a SHA-256 digest. `verify` recomputes the live export, applies the same canonicalisation and compares the digests. It reports whether the exported content has changed; it does not say which records changed.
- **Canonicalisation (`c1`):** values are normalised (floating-point numbers with 15 significant digits, timestamps in UTC to the second, Unicode NFC), keys are united and sorted, and records are sorted. The digest therefore does not depend on JSON formatting, key order or record order. See `backend/analytics_core/canonical.py`.

What a matching digest means, and what it does not:

- It shows that the exported table has the same canonicalised content as the stored snapshot.
- It does not certify the quality of the underlying measurements.
- It does not protect against an administrator who can modify both the stored payload and the digest. Publishing the digest with a release gives stronger external anchoring.
- Changes below 15 significant digits in floating-point values are not detected.
- The export contains database-assigned sample identifiers, so the digest identifies the exported state of one instance. It is not expected to be identical after re-ingesting the same source data into another instance.
- Model code, parameter settings, software versions and execution environments are not captured.

---

## Evaluation scripts

The folder [`analysis/`](analysis/) contains the scripts that reproduce the evaluation reported in the manuscript (ingestion of an open soil-carbon compilation through the API, export repeatability, snapshot verification, serialisation test, a spatial-block random-forest demonstration and a perturbation study). See [`analysis/R/README.md`](analysis/R/README.md) for prerequisites, run order and expected results. The compilation itself is not redistributed.

---

## Testing

```bash
make test
make coverage
```

The backend test suite (pytest) covers authentication, project permissions, sampling and laboratory workflows, export scoping (`?project=`), export determinism, and snapshot creation and verification. For v1.0.0: 97 tests, 90 % statement coverage (migrations and test code excluded; lowest in the analytics views, 72 %). The suite runs on every commit via GitHub Actions (`.github/workflows/`).

---

## Security notes

- Authentication tokens are stored in HttpOnly cookies. Configure `ALLOWED_HOSTS`, `FRONTEND_URL`, and HTTPS appropriately for any non-local deployment.
- Use `DEBUG=False`, a unique `SECRET_KEY`, and strong database credentials in production.
- Place the stack behind a reverse proxy with TLS when exposing it beyond localhost.
- Token handling on logout (rotation or blacklist) is a planned improvement.
- The software has not undergone an independent security audit.

Please report vulnerabilities privately to contact@alpsdatafarm.com rather than opening a public issue.

---

## Limitations

- Evaluation was performed by the developer on two self-operated environments (a local machine and a virtual private server). No independent installation, large-scale benchmark or cross-environment reproducibility study has been carried out.
- Only soil-carbon data were used. Transfer to other domains has not been demonstrated.
- No built-in modelling, interpolation or statistical analysis; the platform provides data for external tools.
- No federation or synchronisation between instances.
- No dedicated object storage for binary files such as photographs or instrument files.
- No explicit provenance graph; the snapshot covers the exported table only (see above).
- Data quality control relies on user input and project workflows; automated validation is limited.
- No satellite, sensor or mobile ingestion in this repository.
- The project is maintained by a single developer.
- Hosted-beta features (agent interface, QR tracking) are not part of this repository and not part of the evaluation.

---

## Planned work

Planned items are intentions, not commitments, and may change.

- Object storage for binary artefacts
- Token rotation or blacklist on logout
- Formal mapping to SOSA/SSN and ISO 19156 vocabularies
- Richer provenance metadata (creator, timestamps, processing history)
- Localisation of changed records during snapshot verification
- Deployment and validation by independent research groups

---

## Citation

If you use this software in academic work, please cite the archived release (Zenodo DOI above) and the accompanying paper. Machine-readable metadata is in [`CITATION.cff`](CITATION.cff); GitHub shows a **Cite this repository** button when that file is on the default branch.

---

## Contributing

Contributions are welcome.

```bash
git checkout -b feature/my-change
# develop with make build / make test
git commit -m "feat: describe the change"
git push origin feature/my-change
```

Open a pull request against `main`. Please follow conventional commit messages, add tests for new API behaviour where practical, and do not commit `.env` files, cookie jars, or secrets. Issue templates for bug reports and feature requests are provided.

---

## License

```
Copyright 2026 Sebastian Wieser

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

Built in Austria 🇦🇹

</div>