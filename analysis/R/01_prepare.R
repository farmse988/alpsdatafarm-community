# =============================================================================
# 01 -- Prepare the open SOC compilation as pipeline workload
# Reads POCMAOC-final.xlsx (path: paper_data_set/ or env var ADF_POCMAOC_PATH),
# builds the tables used by 02_ingest.R: minimal, vegetation_unique,
# sites_unique (one site per coordinate) and samples_plan (one row per sample).
# =============================================================================


library(readxl)
library(dplyr)
library(readr)
library(tibble)




path <- Sys.getenv(
  "ADF_POCMAOC_PATH",
  unset = "paper_data_set/POCMAOC-final.xlsx"
)

if (!file.exists(path)) {
  stop(
    "POCMAOC workbook not found at:\n  ", path, "\n\n",
    "Download the CC BY 4.0 dataset from Figshare:\n",
    "  https://figshare.com/s/501e92df94a15ae4ebfe\n",
    "Place POCMAOC-final.xlsx under paper_data_set/ ",
    "or set Sys.setenv(ADF_POCMAOC_PATH = \"/path/to/file.xlsx\")."
  )
}

env <- read_excel(path, sheet = "Environmental factors")
soc <- read_excel(path, sheet = "SOC")
pub <- read_excel(path, sheet = "publications")

stopifnot(nrow(env) == nrow(soc), nrow(env) == nrow(pub), all(env$NO == pub$NO))

coord_key <- function(lat, lng) sprintf("%.8f_%.8f", as.numeric(lat), as.numeric(lng))

# Jede Beobachtung (später = Sample)
minimal <- tibble(
  source_no     = env$NO,
  lat           = as.numeric(env$Latitude),
  lng           = as.numeric(env$Longitude),
  vegetation    = env$Vegetation,
  ph            = env$pH,
  soc_g_kg      = soc$SOC,
  depth_top_cm  = soc$DEPTHtop,
  depth_bot_cm  = soc$DEPTHbotton,
  depth_label   = paste0(soc$DEPTHtop, "-", soc$DEPTHbotton, " cm"),
  publication   = pub$Publication,
  sample_type   = "Dry soil",
  sampling_date = as.Date("2020-01-01")
) |>
  filter(!is.na(lat), !is.na(lng), !is.na(soc_g_kg)) |>
  mutate(coord_key = coord_key(lat, lng))

# Farming systems
vegetation_unique <- minimal |>
  distinct(vegetation) |>
  arrange(vegetation) |>
  mutate(farming_system_name = vegetation)

# Sites: genau 1 pro Koordinate (~1969)
sites_unique <- minimal |>
  group_by(coord_key, lat, lng) |>
  summarise(
    site_name  = paste0("POCMAOC-LOC-", min(source_no)),
    vegetation = names(sort(table(vegetation), decreasing = TRUE))[1],
    n_samples  = n(),
    .groups    = "drop"
  )

# Samples-Plan: jedes NO hängt an coord_key (Merge später über site_id)
samples_plan <- minimal |>
  select(
    source_no, coord_key, lat, lng, vegetation,
    depth_label, depth_top_cm, depth_bot_cm,
    soc_g_kg, publication, sampling_date, sample_type
  )

# --- Checks ---
stopifnot(n_distinct(sites_unique$coord_key) == nrow(sites_unique))
stopifnot(all(samples_plan$coord_key %in% sites_unique$coord_key))

dup_coords <- sites_unique |> count(lat, lng) |> filter(n > 1)
stopifnot(nrow(dup_coords) == 0)

cat("Unique vegetation:", nrow(vegetation_unique), "\n")
print(vegetation_unique)
cat("Unique sites (coords):", nrow(sites_unique), "\n")
cat("Samples (NO):         ", nrow(samples_plan), "\n")  

