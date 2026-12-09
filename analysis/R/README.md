# Evaluation scripts (manuscript Sections 5.4-5.5)

Scripts that reproduce the AlpsDataFarm evaluation described in the manuscript:
an open soil-organic-carbon compilation is used as a pipeline workload. It is
ingested through the authenticated REST API, and the project-scoped export is
checked for repeatability, snapshot verification and serialisation invariance.
A spatial-block random-forest demonstration and a perturbation study use only
the API export.

**Workload:** open SOC compilation (Sun et al., 2026a,b; CC BY 4.0), used only
as a pipeline workload. No scientific claims are made about its measurements.

All outputs are written to `analysis/results/`.

---

## Prerequisites

### Platform

AlpsDataFarm open-source core running locally:

```bash
make build
make migrate
make up
```

Default API base URL: `http://localhost:8000/api/v1`

### R packages

```r
install.packages(c(
  "httr", "jsonlite", "dplyr", "readxl", "readr", "tibble",
  "digest", "caret", "ranger", "ggplot2", "ggpubr"
))
```

### Python (only for `analysis/table8_serialisations.py`)

Python 3 (standard library only). The script loads the platform's own
canonicalisation from `backend/analytics_core/canonical.py`.

### Working directory

Run the R scripts from `analysis/R`:

```r
setwd("analysis/R")
```

Relative paths (`../results`, `../export_raw.json`) assume this directory.

### Credentials

Set environment variables in the session. **Never commit real credentials.**

```r
Sys.setenv(
  ADF_API_BASE   = "http://localhost:8000/api/v1",
  ADF_EMAIL      = "your@email",
  ADF_PASSWORD   = "your-password",
  ADF_PROJECT_ID = "<id printed by 02_ingest.R>"
)
```

| Variable | Required | Description |
|----------|----------|-------------|
| `ADF_API_BASE` | no | Default `http://localhost:8000/api/v1` |
| `ADF_EMAIL` | yes | Login email |
| `ADF_PASSWORD` | yes | Login password |
| `ADF_PROJECT_ID` | from 03 onwards | Evaluation project id |
| `ADF_POCMAOC_PATH` | no | Path to the compilation workbook (see below) |

`env_session.R.example` is a template with placeholders only. Copy it to
`env_session.R` (gitignored) for local use.

---

## Scripts

Run in this order. Steps 01-06 and the Python script are all part of the
evaluation path of the manuscript.

| Step | Script | Purpose | Manuscript |
|------|--------|---------|------------|
| 1 | `01_prepare.R` | Read the workbook; unique coordinates become sites (1 969); sample plan (3 284) | 5.4.1 |
| 2 | `02_ingest.R` | Ingest project, farming systems, sites, samples and SOC analyses via the API (sources `01_prepare.R`) | 5.4.1 |
| 3 | `03_hash_export_time.R` | Ten consecutive exports: hash of the raw response bytes, server-side canonical digest, wall-clock time | 5.5 |
| 4 | `04_snapshot.R` | Snapshot, verify (match), change one value by 0.001, verify (mismatch), restore, verify (match) | 5.5 |
| 5 | `05_model.R` | Export, spatial block cross-validation, Table 7, Fig. 4; saves `../export_raw.json` | 5.4.3 |
| 6 | `06_study.R` | Seed baseline and perturbation study (Table 9); needs `05_model.R` first | 5.5.2 |
| - | `../table8_serialisations.py` | Same export in four serialisations: file hashes differ, canonical digest does not (Table 8) | 5.5.1 |
| - | `model_core.R` | Shared modelling helpers (sourced by 05 and 06) | |

Run the Python script from the repository root, after `05_model.R` has written
`analysis/results/export_raw.json`:

```bash
python3 analysis/table8_serialisations.py
```

**Side effects on the instance.** Steps 3, 4 and 5 each create a snapshot of the
project. Step 4 changes one laboratory value and restores it before finishing.
Delete surplus snapshots in the web interface if needed.

---

## Input data

Obtain the compilation workbook (`POCMAOC-final.xlsx`) from the public Figshare
deposit cited as Sun et al. (2026b) in the manuscript (Data availability).
Place it at `paper_data_set/POCMAOC-final.xlsx` or set `ADF_POCMAOC_PATH`.
Sheets used: Environmental factors, SOC, publications.

The compilation is **not redistributed** with this repository.

---

## Expected results (developer workstation, local Docker)

Values from the runs used for the manuscript. They are orientation, not a
benchmark.

| Step | Outcome |
|------|---------|
| 1-2 | 1 969 sites, 3 284 samples, 3 284 SOC analyses; export returns 3 284 records |
| 3 | 10 identical raw responses (SHA-256 starts `7ddb47e6`); one canonical digest; median 0.34 s (0.31-0.59 s) |
| 4 | `match: true`, then `match: false` (same row count), then `match: true` after restoring |
| 5 | 145 spatial blocks; p = 9 (M1) and 11 (M2); mtry = 3; RMSE 24.34 / 21.96 / 20.01 g kg-1 (M0 / M1 / M2) |
| 6 | Baseline M2 RMSE 20.04, SD 0.039 (30 seeds); perturbation summary as in Table 9 |
| Python | Four file hashes, one canonical digest |

**The canonical digest is specific to one instance.** The export contains
database-assigned sample identifiers, so re-ingesting the same source data into
another instance is not expected to give the same digest. In the manuscript run
the digest is `1ef2c2aa2603015c9492f4c8848ba4e0a53bc34a2b86e4983d1f83262625db74`
(canonicalisation `c1`). Compare your results with the snapshot digest of your
own instance, not with this value.

---

## Files in `analysis/results/`

| File | Content | Commit to git |
|------|---------|---------------|
| `snapshot_verification.json` | Responses of step 4 | yes |
| `repeat_exports.json` | Summary of step 3 | yes |
| `perturbation_summary.csv` | Table 9 values | yes |
| `fig_soc_model_ab.pdf` | Fig. 4 | yes |
| `perturbation_runs.csv` | All individual runs | no |
| `export_df.rds` | Prepared modelling table | no |

`analysis/export_raw.json` (the exact API response bytes) is also not committed.

Suggested `.gitignore` entries:

```
.Renviron
env_session.R
.Rhistory
.RData
*.Rproj.user
analysis/export_raw.json
analysis/results/export_df.rds
analysis/results/perturbation_runs.csv
paper_data_set/
```

---

## Security

- Credentials only via environment variables or a gitignored local file.
- Do not embed passwords in scripts, notebooks or figure metadata.
- If a secret was ever committed, rotate the password and remove it from the
  history before publishing.

---

## Licence and citation

- Scripts: Apache License 2.0 (repository root licence).
- Workload data: cite Sun et al. (2026a,b) and the Figshare deposit (CC BY 4.0),
  not this folder.

For the evaluated software version, deployment workflow and archive DOI, see
the manuscript section "Software and code availability".