# =============================================================================
# 03 — Project-scoped export: SHA-256 repeatability + orientation timing
# =============================================================================
library(httr)
library(jsonlite)
library(digest)

BASE       <- Sys.getenv("ADF_API_BASE", "http://localhost:8000/api/v1")
EMAIL      <- Sys.getenv("ADF_EMAIL")
PASSWORD   <- Sys.getenv("ADF_PASSWORD")
PROJECT_ID <- project_id # important run 02_ingest before or define 

stopifnot(nzchar(EMAIL), nzchar(PASSWORD), !is.na(PROJECT_ID))

s <- handle(BASE)
stop_for_status(POST(
  paste0(BASE, "/auth/login/"),
  body = list(email = EMAIL, password = PASSWORD),
  encode = "json",
  handle = s
))
message("Authenticated | project #", PROJECT_ID)

fetch_project_export <- function(pid) {
  resp <- GET(
    paste0(BASE, "/analytics/export/"),
    query = list(project = pid),
    handle = s
  )
  stop_for_status(resp)
  content(resp, as = "text", encoding = "UTF-8")
}

canonical_data_json <- function(txt) {
  obj  <- fromJSON(txt, simplifyVector = FALSE)
  data <- obj$data
  if (length(data) == 0) return(toJSON(list(), auto_unbox = TRUE))
  keys <- sort(unique(unlist(lapply(data, names))))
  data <- lapply(data, function(row) {
    row <- row[keys]
    names(row) <- keys
    lapply(row, function(x) if (is.null(x)) NA else x)
  })
  toJSON(data, auto_unbox = TRUE, null = "null", na = "null", digits = NA)
}

hash_export <- function(txt) {
  digest(canonical_data_json(txt), algo = "sha256", serialize = FALSE)
}

# 10× Hash
hs <- vapply(1:10, function(i) {
  Sys.sleep(1)
  hash_export(fetch_project_export(PROJECT_ID))
}, character(1))

n <- fromJSON(fetch_project_export(PROJECT_ID))$count
message("Rows: ", n)
message("Unique hashes: ", length(unique(hs)), " (expect 1)")
print(table(hs))
stopifnot(length(unique(hs)) == 1L)

# 10× Timing
tm <- replicate(10, system.time({
  invisible(fetch_project_export(PROJECT_ID))
})["elapsed"])

message(sprintf(
  "Export timing (s): median=%.2f min=%.2f max=%.2f | n=%s | project=#%s",
  median(tm), min(tm), max(tm), n, PROJECT_ID
))

