# =============================================================================
# 04 — Snapshot → verify (match) → mutate → verify (mismatch)
# Prerequisite: project from 02_ingest with ~3284 rows (e.g. PROJECT_ID = 44)
# =============================================================================
library(httr)
library(jsonlite)
library(dplyr)

BASE       <- Sys.getenv("ADF_API_BASE", "http://localhost:8000/api/v1")
EMAIL      <- Sys.getenv("ADF_EMAIL")
PASSWORD   <- Sys.getenv("ADF_PASSWORD")
PROJECT_ID <- as.integer(Sys.getenv("ADF_PROJECT_ID", "44"))

stopifnot(nzchar(EMAIL), nzchar(PASSWORD), !is.na(PROJECT_ID))

s <- handle(BASE)
stop_for_status(POST(
  paste0(BASE, "/auth/login/"),
  body = list(email = EMAIL, password = PASSWORD),
  encode = "json",
  handle = s
))
message("Authenticated | project #", PROJECT_ID)



json_body <- function(resp) {
  content(resp, as = "text", encoding = "UTF-8") |>
    fromJSON(simplifyVector = FALSE)
}

# 1) create Snapshot 
snap_resp <- POST(
  paste0(BASE, "/analytics/snapshots/"),
  body = list(project = PROJECT_ID),
  encode = "json",
  handle = s
)
if (http_error(snap_resp)) {
  message(content(snap_resp, as = "text", encoding = "UTF-8"))
  stop_for_status(snap_resp)
}
snap <- json_body(snap_resp)
print(snap)  

snapshot_id <- snap$id
if (is.null(snapshot_id)) snapshot_id <- snap$uuid
if (is.null(snapshot_id)) snapshot_id <- snap$pk
stopifnot(!is.null(snapshot_id))
message("Snapshot id: ", snapshot_id)
if (!is.null(snap$sha256)) message("sha256: ", snap$sha256)

# 2) Verify → MATCH
ver1 <- POST(
  paste0(BASE, "/analytics/snapshots/", snapshot_id, "/verify/"),
  handle = s
)
if (http_error(ver1)) {
  message(content(ver1, as = "text", encoding = "UTF-8"))
  stop_for_status(ver1)
}
v1 <- json_body(ver1)
message("Verify #1: ", toJSON(v1, auto_unbox = TRUE))

match1 <- isTRUE(v1$match) ||
  identical(v1$status, "match") ||
  isTRUE(v1$ok) ||
  identical(v1$result, "match")
stopifnot(match1)
message("OK — match")


labs <- GET(
  paste0(BASE, "/lab/analyses/"),
  query = list(page_size = 5),
  handle = s
)
stop_for_status(labs)
lab_raw <- content(labs, as = "text", encoding = "UTF-8") |> fromJSON()
lab_df <- if (!is.null(lab_raw$results)) lab_raw$results else lab_raw
analysis_id <- as.integer(lab_df$id[1])
old_val <- as.numeric(lab_df$final_data[1])
new_val <- old_val + 0.001
message("Mutate analysis #", analysis_id, ": ", old_val, " → ", new_val)

patch <- PATCH(
  paste0(BASE, "/lab/analyses/", analysis_id, "/"),
  body = list(final_data = new_val),
  encode = "json",
  handle = s
)
if (http_error(patch)) {
  message(content(patch, as = "text", encoding = "UTF-8"))
  stop_for_status(patch)
}

# 4) Verify → MISMATCH
ver2 <- POST(
  paste0(BASE, "/analytics/snapshots/", snapshot_id, "/verify/"),
  handle = s
)
stop_for_status(ver2)
v2 <- json_body(ver2)
message("Verify #2: ", toJSON(v2, auto_unbox = TRUE))

match2 <- isTRUE(v2$match) ||
  identical(v2$status, "match") ||
  isTRUE(v2$ok) ||
  identical(v2$result, "match")
stopifnot(!isTRUE(match2))
message("OK — mismatch")


PATCH(
  paste0(BASE, "/lab/analyses/", analysis_id, "/"),
  body = list(final_data = old_val),
  encode = "json",
  handle = s
)
message("04 done")