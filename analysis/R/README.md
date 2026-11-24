# Scale evaluation scripts (paper Section 5.4–5.5)

R scripts that reproduce the AlpsDataFarm pipeline evaluation described in the
manuscript: prepare an open soil-organic-carbon compilation as workload, ingest
it through the authenticated REST API, verify export repeatability and snapshot
integrity, and run a spatial-block modelling demonstration driven solely by the
API export.

**Workload:** open SOC compilation associated with Sun et al. (2026) (CC BY 4.0).  
Used **only** as a pipeline workload — no scientific claims are made about the
underlying measurements.

---

## Prerequisites

### Platform

- AlpsDataFarm open-source core running locally (Docker):

  ```bash
  make build
  make migrate
  make up
  ```

- API base URL (default): `http://localhost:8000/api/v1`

### R packages

```r
install.packages(c(
  "httr", "jsonlite", "dplyr", "readxl", "readr", "tibble",
  "digest", "caret", "ranger", "ggplot2", "ggpubr"
))
```

Optional for maps in exploratory notebooks: `sf`, `leaflet`.

### Credentials

Set environment variables. **Never commit real passwords.**

```r
# Option A — interactive session (local only; placeholders in any tracked file)
Sys.setenv(
  ADF_API_BASE = "http://localhost:8000/api/v1",
  ADF_EMAIL    = "your@email",
  ADF_PASSWORD = "your-password"
)

# Option B — project-local .Renviron (must be gitignored)
# ADF_API_BASE=http://localhost:8000/api/v1
# ADF_EMAIL=...
# ADF_PASSWORD=...
```

| Variable | Required | Description |
|----------|----------|-------------|
| `ADF_API_BASE` | no | Default `http://localhost:8000/api/v1` |
| `ADF_EMAIL` | yes | Login email |
| `ADF_PASSWORD` | yes | Login password |
| `ADF_PROJECT_ID` | after ingest | Evaluation project id from `02_ingest.R` |

`env_session.R` in this folder is a **template with placeholders only**.  
A local copy that contains real credentials must be listed in `.gitignore`.

Suggested `.gitignore` entries:

```
.Renviron
env_session.R
.Rhistory
.RData
*.Rproj.user
```

---

## Scripts

Run **in order** 01 → 05 for the paper evaluation path.

| Script | Purpose |
|--------|---------|
| `01_prepare.R` | Read POCMAOC workbook; build minimal tables; unique coordinates → sites (~1 969); samples plan (3 284) |
| `02_ingest.R` | Authenticated API: project, farming systems, sites, samples, laboratory analyses (SOC) |
| `03_hash_export_time.R` | Ten project-scoped exports; SHA-256 of canonicalised JSON; wall-clock timing |
| `04_snapshot.R` | Create snapshot → verify match → mutate one lab value → verify mismatch → restore |
| `05_model.R` | Export via API → spatial block CV (random forest) → `fig_soc_model_ab.pdf` + caption text |
| `model_core.R` | Shared modelling helpers (sourced by `05_model.R` / optional studies) |
| `06_study.R` | Optional extension studies (e.g. perturbation); not required for the core 01–05 path |

After `02_ingest.R`, set:

```r
Sys.setenv(ADF_PROJECT_ID = "<id printed by 02_ingest>")
```

or assign `project_id` / `PROJECT_ID` in the session before running 03–05.

---

## Input data

Place the Sun et al. (2026) compilation workbook where `01_prepare.R` expects it
(default path is set inside that script, e.g. `paper_data_set/POCMAOC-final.xlsx`).

Sheets used: Environmental factors, SOC, publications.  
**Do not redistribute** the compilation with this repository; cite the original
Figshare deposit (CC BY 4.0) as in the manuscript Data availability section.

---

## Expected results (illustrative, local Docker)

Numbers depend on hardware and API rate limits; the following matched a
developer workstation run used for the paper figures/tables.

| Step | Typical outcome |
|------|------------------|
| Prepare | ~1 969 unique coordinate sites; 3 284 sample rows |
| Ingest | Same counts as linked project / site / sample / lab records |
| Export hash | Identical SHA-256 across 10 consecutive project-scoped exports |
| Export time | Median on the order of ~0.4 s (orientation only, not a benchmark) |
| Snapshot | `match: true` on unchanged data; `match: false` after one `final_data` change |
| Model | M0 / M1 / M2 metrics as reported in the paper table (pipeline demonstration only) |

---

## Security

- Credentials only via environment variables or a **gitignored** local file.
- Do not embed passwords in scripts, notebooks, or figure metadata committed to git.
- If a secret was ever committed, rotate the password and remove it from history.

---

## Licence and citation

- These scripts are part of the AlpsDataFarm paper materials (see repository root licence).
- Platform: AlpsDataFarm community edition, Apache License 2.0.
- Workload data: cite Sun et al. and the Figshare deposit (CC BY 4.0), not this folder.

For the evaluated software version, Docker workflow, and archive DOI, see the
manuscript section “Software and code availability”.
```