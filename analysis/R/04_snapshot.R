# =============================================================================
# 04 -- Snapshot -> verify (match) -> change one value -> verify (mismatch)
#       -> restore -> verify (match again)
# Prerequisite: evaluation project from 02_ingest.R (3 284 records)
# Set ADF_EMAIL, ADF_PASSWORD and ADF_PROJECT_ID in the session.
# Note: every run creates a new snapshot; delete extra ones in the web interface.
# =============================================================================
library(httr)
library(jsonlite)

BASE       <- Sys.getenv("ADF_API_BASE", "http://localhost:8000/api/v1")
EMAIL      <- Sys.getenv("ADF_EMAIL")
PASSWORD   <- Sys.getenv("ADF_PASSWORD")
PROJECT_ID <- as.integer(Sys.getenv("ADF_PROJECT_ID"))
stopifnot(nzchar(EMAIL), nzchar(PASSWORD), !is.na(PROJECT_ID))

s <- handle(BASE)
stop_for_status(POST(paste0(BASE, "/auth/login/"),
                     body = list(email = EMAIL, password = PASSWORD),
                     encode = "json", handle = s))
message("Authenticated | project #", PROJECT_ID)

json_body <- function(resp) {
  stop_for_status(resp)
  content(resp, as = "text", encoding = "UTF-8") |> fromJSON(simplifyVector = FALSE)
}
verify <- function(id) {
  json_body(POST(paste0(BASE, "/analytics/snapshots/", id, "/verify/"), handle = s))
}
set_value <- function(id, value) {
  stop_for_status(PATCH(paste0(BASE, "/lab/analyses/", id, "/"),
                        body = list(final_data = value), encode = "json", handle = s))
}

# 1) Create snapshot of the unchanged project
snap <- json_body(POST(paste0(BASE, "/analytics/snapshots/"),
                       body = list(project = PROJECT_ID), encode = "json", handle = s))
snapshot_id <- snap$id
stopifnot(!is.null(snapshot_id))
message("Snapshot ", snapshot_id, " | rows: ", snap$n_rows, " | sha256: ", snap$sha256,
        " | canonicalisation: ", snap$canonicalization_version)

# 2) Verify -> match
v1 <- verify(snapshot_id)
message("Verify #1: ", toJSON(v1, auto_unbox = TRUE))
stopifnot(isTRUE(v1$match))

# 3) Change one laboratory value by 0.001; always restore it afterwards
labs <- json_body(GET(paste0(BASE, "/lab/analyses/"),
                      query = list(page_size = 5), handle = s))
lab_rows    <- if (!is.null(labs$results)) labs$results else labs
analysis_id <- as.integer(lab_rows[[1]]$id)
old_val     <- as.numeric(lab_rows[[1]]$final_data)
new_val     <- old_val + 0.001
message("Change analysis #", analysis_id, ": ", old_val, " -> ", new_val)

v2 <- v3 <- NULL
tryCatch({
  set_value(analysis_id, new_val)
  # 4) Verify -> mismatch
  v2 <- verify(snapshot_id)
  message("Verify #2: ", toJSON(v2, auto_unbox = TRUE))
  stopifnot(identical(v2$match, FALSE),
            identical(v2$n_rows_live, v2$n_rows_snapshot))
}, finally = {
  # 5) Restore the original value, whatever happened above
  set_value(analysis_id, old_val)
  message("Restored analysis #", analysis_id, " to ", old_val)
})

# 6) Verify -> match again
v3 <- verify(snapshot_id)
message("Verify #3: ", toJSON(v3, auto_unbox = TRUE))
stopifnot(isTRUE(v3$match))

dir.create("../results", showWarnings = FALSE)
writeLines(toJSON(list(snapshot = snap, verify_unchanged = v1,
                       verify_changed = v2, verify_restored = v3),
                  auto_unbox = TRUE, pretty = TRUE),
           "../results/snapshot_verification.json")
message("04 done")