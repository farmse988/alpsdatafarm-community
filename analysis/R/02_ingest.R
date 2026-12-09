# =============================================================================
# 02 -- Ingest the evaluation workload through the REST API
# Builds the project, farming systems, sites, samples and SOC analyses.
# Sources 01_prepare.R, which provides: minimal, vegetation_unique,
# sites_unique and samples_plan.
# Run from analysis/R; set ADF_EMAIL and ADF_PASSWORD (see README).
# =============================================================================

library(httr)
library(jsonlite)
library(dplyr)
library(readxl)
library(readr)
library(tibble)

source("01_prepare.R")

BASE <- Sys.getenv("ADF_API_BASE", "http://localhost:8000/api/v1")
EMAIL <- Sys.getenv("ADF_EMAIL")
PASSWORD <- Sys.getenv("ADF_PASSWORD")
stopifnot(nzchar(EMAIL), nzchar(PASSWORD))

s <- handle(BASE)

# -----------------------------------------------------------------------------
#
# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------
json_get <- function(path, query = list()) {
  resp <- GET(paste0(BASE, path), query = query, handle = s)
  stop_for_status(resp)
  raw <- content(resp, as = "text", encoding = "UTF-8") |> fromJSON()
  if (!is.null(raw$results)) raw$results else raw
}

# -----------------------------------------------------------------------------
# 1. AUTH
# -----------------------------------------------------------------------------
login <- POST(
  paste0(BASE, "/auth/login/"),
  body = list(email = EMAIL, password = PASSWORD),
  encode = "json",
  handle = s
)
stop_for_status(login)
message("Authenticated")

# -----------------------------------------------------------------------------
# 2. PROJECT
# -----------------------------------------------------------------------------
cats <- json_get("/project-categories/")
category_id <- if (is.data.frame(cats)) cats$id[1] else cats[[1]]$id

proj_resp <- POST(
  paste0(BASE, "/projects/"),
  body = list(
    name         = "AlpsDataFarm pipeline evaluation",
    category     = as.integer(category_id),
    visibility   = "private",
    data_license = "cc_by",
    config       = list(
      purpose = "pipeline_evaluation",
      source  = "POCMAOC open compilation",
      note    = "External open data for API/workflow tests; not owned by this platform."
    )
  ),
  encode = "json",
  handle = s
)
if (http_error(proj_resp)) {
  message(content(proj_resp, as = "text", encoding = "UTF-8"))
  stop_for_status(proj_resp)
}
project_id <- content(proj_resp, as = "parsed")$id
message("Project #", project_id)

# -----------------------------------------------------------------------------
# 3. FARMING SYSTEMS
# -----------------------------------------------------------------------------
fs_existing <- json_get("/farming-systems/")
existing_names <- if (is.data.frame(fs_existing) && nrow(fs_existing) > 0) {
  fs_existing$name
} else {
  character(0)
}

create_fs <- function(name) {
  if (name %in% existing_names) {
    if (is.data.frame(fs_existing)) {
      return(as.integer(fs_existing$id[fs_existing$name == name][1]))
    }
  }
  resp <- POST(
    paste0(BASE, "/farming-systems/"),
    body = list(name = name),
    encode = "json",
    handle = s
  )
  stop_for_status(resp)
  as.integer(content(resp, as = "parsed")$id)
}

fs_ids <- setNames(
  vapply(vegetation_unique$farming_system_name, create_fs, integer(1)),
  vegetation_unique$farming_system_name
)
message("Farming systems: ", paste(names(fs_ids), fs_ids, collapse = ", "))

# -----------------------------------------------------------------------------
# 4. SITES — unique coordinates (~1969)
# -----------------------------------------------------------------------------
stopifnot(exists("sites_unique"), exists("samples_plan"))

sites_to_create <- sites_unique |>
  mutate(farming_system_id = unname(fs_ids[vegetation]))
stopifnot(!any(is.na(sites_to_create$farming_system_id)))

create_site <- function(row) {
  resp <- POST(
    paste0(BASE, "/sites/"),
    body = list(
      name              = row$site_name,
      lat               = as.numeric(row$lat),
      lng               = as.numeric(row$lng),
      project           = as.integer(project_id),
      farming_system_id = as.integer(row$farming_system_id)
    ),
    encode = "json",
    handle = s
  )
  if (http_error(resp)) {
    message(row$site_name, " [", status_code(resp), "] ",
            content(resp, as = "text", encoding = "UTF-8"))
    return(tibble(coord_key = row$coord_key, site_id = NA_integer_, ok = FALSE))
  }
  tibble(
    coord_key = row$coord_key,
    site_id   = as.integer(content(resp, as = "parsed")$id),
    ok        = TRUE
  )
}

fetch_loc_sites <- function() {
  out <- list()
  page <- 1L
  repeat {
    raw_resp <- GET(
      paste0(BASE, "/sites/"),
      query = list(page = page, page_size = 200),
      handle = s
    )
    stop_for_status(raw_resp)
    raw <- content(raw_resp, as = "text", encoding = "UTF-8") |> fromJSON()
    batch <- if (!is.null(raw$results)) raw$results else raw
    if (!is.data.frame(batch) || nrow(batch) == 0) break
    out[[page]] <- batch
    nxt <- raw[["next"]]
    if (is.null(nxt) || is.na(nxt) || identical(nxt, "")) break
    page <- page + 1L
    if (page > 50L) break
  }
  if (!length(out)) return(tibble())
  bind_rows(out) |>
    filter(grepl("^POCMAOC-LOC-", name)) |>
    mutate(coord_key = sprintf("%.8f_%.8f", as.numeric(lat), as.numeric(lng))) |>
    distinct(coord_key, .keep_all = TRUE)
}

existing <- fetch_loc_sites()
target_n <- nrow(sites_to_create)

if (nrow(existing) >= target_n) {
  message("Using existing LOC sites: ", nrow(existing))
  site_map_clean <- existing |>
    transmute(coord_key, site_id = as.integer(id), ok = TRUE)
  t_sites <- 0
} else {
  done_keys <- if (nrow(existing) > 0) existing$coord_key else character(0)
  todo <- sites_to_create |> filter(!coord_key %in% done_keys)
  message("Creating sites: ", nrow(todo), " / target ", target_n)
  
  t_sites <- system.time({
    site_map <- vector("list", nrow(todo))
    for (i in seq_len(nrow(todo))) {
      site_map[[i]] <- create_site(todo[i, ])
      if (i %% 100 == 0 || i == nrow(todo)) message(i, " / ", nrow(todo))
    }
  })["elapsed"]
  
  site_map_clean <- bind_rows(
    if (nrow(existing) > 0)
      existing |> transmute(coord_key, site_id = as.integer(id), ok = TRUE)
    else tibble(),
    bind_rows(site_map)
  ) |>
    filter(ok) |>
    distinct(coord_key, .keep_all = TRUE)
}

site_ids_by_coord <- setNames(site_map_clean$site_id, site_map_clean$coord_key)
message("Unique OK sites: ", length(site_ids_by_coord))
# -----------------------------------------------------------------------------
# 5. SAMPLE TYPE + DEPTHS
# -----------------------------------------------------------------------------
st_df <- json_get("/sampling/sample-types/")
if (is.data.frame(st_df) && "Dry soil" %in% st_df$name) {
  sample_type_id <- as.integer(st_df$id[st_df$name == "Dry soil"][1])
} else {
  resp <- POST(
    paste0(BASE, "/sampling/sample-types/"),
    body = list(name = "Dry soil"),
    encode = "json",
    handle = s
  )
  stop_for_status(resp)
  sample_type_id <- as.integer(content(resp, as = "parsed")$id)
}
message("Sample type #", sample_type_id)

d_df <- json_get("/sampling/depths/")
depths_needed <- minimal |>
  distinct(depth_top_cm, depth_bot_cm, depth_label) |>
  filter(!is.na(depth_top_cm), !is.na(depth_bot_cm))

create_depth <- function(top, bot, label) {
  if (is.data.frame(d_df) && nrow(d_df) > 0) {
    hit <- which(d_df$upper_boundary == top & d_df$lower_boundary == bot)
    if (length(hit) > 0) return(as.integer(d_df$id[hit[1]]))
  }
  resp <- POST(
    paste0(BASE, "/sampling/depths/"),
    body = list(
      label          = label,
      upper_boundary = top,
      lower_boundary = bot
    ),
    encode = "json",
    handle = s
  )
  stop_for_status(resp)
  as.integer(content(resp, as = "parsed")$id)
}

depth_ids <- integer(0)
for (i in seq_len(nrow(depths_needed))) {
  r <- depths_needed[i, ]
  depth_ids[r$depth_label] <- create_depth(r$depth_top_cm, r$depth_bot_cm, r$depth_label)
}
message("Depths: ", length(depth_ids))

# -----------------------------------------------------------------------------
# 6. SAMPLES
# -----------------------------------------------------------------------------
# -----------------------------------------------------------------------------
# 6. SAMPLES — 3284 rows, site via coord_key
# -----------------------------------------------------------------------------
samples_to_create <- samples_plan |>
  transmute(
    source_no        = source_no,
    site_id          = unname(site_ids_by_coord[coord_key]),
    depth_id         = unname(depth_ids[depth_label]),
    soil_sample_type = sample_type_id,
    sampling_date    = as.character(sampling_date),
    comment          = publication
  )

stopifnot(!any(is.na(samples_to_create$site_id)))
stopifnot(!any(is.na(samples_to_create$depth_id)))
message("Samples to create: ", nrow(samples_to_create))



create_sample <- function(row) {
  resp <- POST(
    paste0(BASE, "/sampling/samples/"),
    body = list(
      site             = as.integer(row$site_id),
      depth            = as.integer(row$depth_id),
      soil_sample_type = as.integer(row$soil_sample_type),
      sampling_date    = row$sampling_date,
      lab_id           = as.integer(row$source_no),
      comment          = row$comment
    ),
    encode = "json",
    handle = s
  )
  if (http_error(resp)) {
    message("Sample ", row$source_no, " [", status_code(resp), "] ",
            content(resp, as = "text", encoding = "UTF-8"))
    return(tibble(source_no = row$source_no, sample_id = NA_integer_, ok = FALSE))
  }
  tibble(
    source_no = row$source_no,
    sample_id = as.integer(content(resp, as = "parsed")$id),
    ok        = TRUE
  )
}

t_samples <- system.time({
  sample_map <- vector("list", nrow(samples_to_create))
  for (i in seq_len(nrow(samples_to_create))) {
    sample_map[[i]] <- create_sample(samples_to_create[i, ])
    if (i %% 100 == 0 || i == nrow(samples_to_create)) {
      message(i, " / ", nrow(samples_to_create))
    }
  }
  sample_map <- bind_rows(sample_map)
})["elapsed"]
message("Samples OK: ", sum(sample_map$ok), " | failed: ", sum(!sample_map$ok))

sample_ids <- setNames(
  sample_map$sample_id[sample_map$ok],
  sample_map$source_no[sample_map$ok]
)

# -----------------------------------------------------------------------------
# 7. LAB DEVICE → SOC TYPE → ANALYSES
# -----------------------------------------------------------------------------
dev_df <- json_get("/lab/devices/")
if (is.data.frame(dev_df) && nrow(dev_df) > 0) {
  lab_device_id <- as.integer(dev_df$id[1])
} else {
  resp <- POST(
    paste0(BASE, "/lab/devices/"),
    body = list(name = "Literature / compiled data", location = "n/a"),
    encode = "json",
    handle = s
  )
  stop_for_status(resp)
  lab_device_id <- as.integer(content(resp, as = "parsed")$id)
}
message("Lab device #", lab_device_id)

lt_df <- json_get("/lab/types/")
if (is.data.frame(lt_df) && "SOC" %in% lt_df$name) {
  soc_type_id <- as.integer(lt_df$id[lt_df$name == "SOC"][1])
} else {
  resp <- POST(
    paste0(BASE, "/lab/types/"),
    body = list(
      name          = "SOC",
      method        = "literature compilation",
      unit          = "g kg-1",
      is_public     = TRUE,
      lab_device_id = lab_device_id
    ),
    encode = "json",
    handle = s
  )
  stop_for_status(resp)
  soc_type_id <- as.integer(content(resp, as = "parsed")$id)
}
message("SOC type #", soc_type_id)

labs_to_create <- minimal |>
  transmute(
    source_no  = source_no,
    sample_id  = unname(sample_ids[as.character(source_no)]),
    final_data = soc_g_kg,
    date       = as.character(sampling_date)
  ) |>
  filter(!is.na(sample_id), !is.na(final_data))

create_lab <- function(row) {
  resp <- POST(
    paste0(BASE, "/lab/analyses/"),
    body = list(
      field_soil_sample = as.integer(row$sample_id),
      analysis_type     = as.integer(soc_type_id),
      final_data        = as.numeric(row$final_data),
      date              = row$date
    ),
    encode = "json",
    handle = s
  )
  if (http_error(resp)) {
    message("Lab ", row$source_no, " [", status_code(resp), "] ",
            content(resp, as = "text", encoding = "UTF-8"))
    return(FALSE)
  }
  TRUE
}

ok_lab <- 0L
t_labs <- system.time({
  ok_lab <- 0L
  for (i in seq_len(nrow(labs_to_create))) {
    if (create_lab(labs_to_create[i, ])) ok_lab <- ok_lab + 1L
    if (i %% 100 == 0 || i == nrow(labs_to_create)) {
      message(i, " / ", nrow(labs_to_create), " (ok=", ok_lab, ")")
    }
  }
})["elapsed"]
message("Lab analyses OK: ", ok_lab)

# -----------------------------------------------------------------------------
# 8. EXPORT CHECK
# -----------------------------------------------------------------------------
t_export <- system.time({
  exp <- GET(
    paste0(BASE, "/analytics/export/"),
    query = list(project = project_id),
    handle = s
  )
  stop_for_status(exp)
  payload <- content(exp, as = "text", encoding = "UTF-8") |> fromJSON()
})["elapsed"]

stop_for_status(exp)
payload <- content(exp, as = "text", encoding = "UTF-8") |> fromJSON()
out <- as.data.frame(payload$data)

poc <- out[grepl("^POCMAOC-LOC-", out$site), , drop = FALSE]

message("Export total:  ", nrow(out))
message("POCMAOC rows:  ", nrow(poc), " (target ~3284 analyses)")
message("Unique sites:  ", length(unique(poc$site)), " (target ~1969)")
print(head(poc[, intersect(c("project", "site", "farming_system",
                             "depth", "analysis_type", "unit", "final_data"),
                           names(poc)), drop = FALSE]))



message(sprintf(
  "Ingest timing (s): sites=%.1f samples=%.1f labs=%.1f export=%.2f total=%.1f | n_sites=%d n_samples=%d n_labs=%d",
  t_sites, t_samples, t_labs, t_export,
  t_sites + t_samples + t_labs,
  length(site_ids_by_coord), sum(sample_map$ok, na.rm = TRUE), ok_lab
))
