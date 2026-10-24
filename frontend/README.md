<div align="center">

<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="24" height="24" rx="6" fill="#14532d" fill-opacity="0.3"/>
  <rect width="24" height="24" rx="6" stroke="#22c55e" stroke-opacity="0.2" stroke-width="0.5"/>
  <path d="M3 19L9 10L12 14" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M10 19L16 7L21 19" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M3 19H21" stroke="#4ade80" stroke-width="1.5" stroke-opacity="0.35" stroke-linecap="round"/>
</svg>

# AlpsDataFarm Community

**Self-Hosted Geodata & Soil Intelligence Platform**

*For Agriculture · Environmental Science · Construction*

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-green.svg)](https://opensource.org/licenses/Apache-2.0)
[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-6.x-092E20?logo=django&logoColor=white)](https://djangoproject.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL+PostGIS-15-4169E1?logo=postgresql&logoColor=white)](https://postgis.net)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://hub.docker.com)
[![MapLibre](https://img.shields.io/badge/MapLibre_GL_JS-5.x-396CB2?logo=maplibre&logoColor=white)](https://maplibre.org)

<br/>

> **From field & lab data → structured, queryable geospatial insights — fully self-hosted, white-label ready.**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [What's in this Repo](#-whats-in-this-repo)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [White-Label / Branding](#-white-label--branding)
- [API Reference](#-api-reference)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Overview

**AlpsDataFarm Community** is the open-source, self-hosted core of the AlpsDataFarm platform for collecting, managing, and analyzing soil and geospatial data across agriculture, environmental science, and geotechnical engineering.

This repository is a deliberately reduced fork of the main AlpsDataFarm platform: it contains the core data-management features (projects, soil sampling, lab analyses, GIS mapping) that anyone can self-host for free. Advanced features (AI-powered analysis, export/reporting tools) are part of the hosted AlpsDataFarm Cloud offering and are **not** included here — see [License](#-license) for details.

This repo runs as a standalone local application, not a marketing site — the landing page is a direct login screen, ready for you to deploy under your own name and branding (see [White-Label](#-white-label--branding)).

---

## 📦 What's in this Repo

| Included ✅ | Not Included (Cloud-only) ❌ |
|---|---|
| Projects & site management | AI-powered natural language queries |
| Soil sampling workflow | Automated PDF / Excel exports & reporting |
| Lab analysis tracking | |
| Interactive GIS maps (MapLibre) | |
| Analytics dashboard (charts, maps, project lists) | |
| JWT-based authentication | |
| Full REST API | |

---

## 🧱 Tech Stack

### 🐍 Backend
| Technology | Purpose |
|------------|---------|
| ![Python](https://img.shields.io/badge/-Python-3776AB?logo=python&logoColor=white) | Core language |
| ![Django](https://img.shields.io/badge/-Django-092E20?logo=django&logoColor=white) | Web framework |
| ![DRF](https://img.shields.io/badge/-Django_REST_Framework-ff1709?logo=django&logoColor=white) | API layer |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL_+_PostGIS-4169E1?logo=postgresql&logoColor=white) | Spatial database |
| ![SimpleJWT](https://img.shields.io/badge/-SimpleJWT-000000?logo=jsonwebtokens&logoColor=white) | Authentication |

### ⚛️ Frontend
| Technology | Purpose |
|------------|---------|
| ![Next.js](https://img.shields.io/badge/-Next.js_16-000000?logo=nextdotjs&logoColor=white) | React framework |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?logo=typescript&logoColor=white) | Type safety |
| ![Tailwind](https://img.shields.io/badge/-Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white) | Styling |
| ![MapLibre](https://img.shields.io/badge/-MapLibre_GL_JS-396CB2) | GPU maps |
| ![Recharts](https://img.shields.io/badge/-Recharts-22c55e) | Data visualization |

---

## ⚡ Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone

```bash
git clone https://github.com/farmse988/alpsdatafarm-community
cd alpsdatafarm-community
```

### 2. Configure environment

This project uses **two separate `.env` files** — one for the backend/database, one for the frontend.

```bash
cp backend/env.example backend/.env
# edit backend/.env and fill in your own values (DB credentials, SECRET_KEY)

cp frontend/.env.example frontend/.env
# edit frontend/.env — at minimum set NEXT_PUBLIC_API_URL
```

> ⚠️ Both `.env` files are gitignored. Never commit real credentials.

### 3. Build & start

```bash
make build      # builds images and starts all containers
make migrate    # applies database migrations
make superuser  # optional: create an admin login
```

Then open:
- **App**: [http://localhost:3000](http://localhost:3000)
- **API**: [http://localhost:8000/api/](http://localhost:8000/api/)
- **Admin**: [http://localhost:8000/admin/](http://localhost:8000/admin/)

### Other commands

```bash
make up       # start without rebuilding
make down     # stop all containers
make logs     # follow logs
make restart  # restart containers
```

---

## 🎨 White-Label / Branding

This repo is built so you can deploy it under your own institute's or organization's name without touching any code — just set these variables in `frontend/.env`:

```dotenv
NEXT_PUBLIC_INSTANCE_NAME=Your Organization Name
NEXT_PUBLIC_INSTANCE_TAGLINE=Your tagline here
```

These values are read at build time and shown in the header, footer, and page title throughout the app. A small "Powered by AlpsDataFarm — Open Source" credit remains in the footer.

> ⚠️ `NEXT_PUBLIC_*` variables are baked in at **build time**, not runtime. After changing them, you must rebuild the frontend:
> ```bash
> make build
> ```
> A simple restart (`make up` / `docker restart`) is not enough.

---

## 📡 API Reference

Base URL: `http://localhost:8000/api/v1/`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/auth/register/` | Create account | Public |
| `POST` | `/auth/token/` | Login → set JWT cookie | Public |
| `POST` | `/auth/logout/` | Clear auth cookie | Public |
| `GET` | `/auth/me/` | Current user profile | 🔒 |
| `GET` | `/projects/` | List projects | 🔒 |
| `POST` | `/projects/` | Create project | 🔒 |
| `GET` | `/sites/?bbox=<west>,<south>,<east>,<north>` | List sites in a WGS84 bounding box (longitude/latitude); bbox results are unpaginated | 🔒 |
| `GET` | `/lab-analyses/` | List soil analyses | 🔒 |
| `GET` | `/analytics/` | Aggregated metrics | 🔒 |

Example: `GET /api/v1/sites/?bbox=13.7,47.5,13.9,47.7` returns sites inside the visible map bounds. The bbox values are west, south, east, north; you can combine the parameter with `project=<id>`.

---

## 🤝 Contributing

Contributions are welcome.

```bash
# 1. Fork the repository
# 2. Create your feature branch
git checkout -b feature/my-feature

# 3. Commit with conventional commits
git commit -m "feat: add soil pH heatmap layer"

# 4. Push and open a pull request
git push origin feature/my-feature
```

Please follow clean code practices and add tests for new endpoints where applicable.

---

## 📜 License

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

This repository contains the **open-core** of AlpsDataFarm. Advanced features (AI-powered analysis, automated exports/reporting, multi-tenant infrastructure) are part of the hosted **AlpsDataFarm Cloud** and are distributed separately under a commercial license.

---

<div align="center">

Made with ❤️ in Austria 🇦🇹

</div>