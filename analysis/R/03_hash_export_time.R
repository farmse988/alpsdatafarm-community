# =============================================================================
# 03 -- Ten consecutive project-scoped exports: repeatability and timing
# For each export: wall-clock time of the request, SHA-256 of the raw response
# bytes, and the server-side canonical digest (c1) from a snapshot verification.
# Set ADF_EMAIL, ADF_PASSWORD and ADF_PROJECT_ID in the session.
# Note: creates one snapshot; delete it in the web interface if not needed.
# =============================================================================
library(httr)
library(jsonlite)
library(digest)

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

# Reference snapshot (canonical digest of the unchanged project, version c1)
snap <- json_body(POST(paste0(BASE, "/analytics/snapshots/"),
                       body = list(project = PROJECT_ID), encode = "json", handle = s))
message("Snapshot digest (c1): ", snap$sha256, " | rows: ", snap$n_rows)

N <- 10
raw_hash <- character(N); live_digest <- character(N)
time_s <- numeric(N); n_rows <- integer(N)

for (i in seq_len(N)) {
  t0 <- Sys.time()
  resp <- GET(paste0(BASE, "/analytics/export/"),
              query = list(project = PROJECT_ID), handle = s)
  time_s[i] <- as.numeric(difftime(Sys.time(), t0, units = "secs"))
  stop_for_status(resp)
  
  bytes <- content(resp, as = "raw")
  raw_hash[i] <- digest(bytes, algo = "sha256", serialize = FALSE)
  n_rows[i]   <- fromJSON(rawToChar(bytes))$count
  
  v <- json_body(POST(paste0(BASE, "/analytics/snapshots/", snap$id, "/verify/"),
                      handle = s))
  live_digest[i] <- v$live_sha256
  Sys.sleep(1)
}

result <- list(
  n_rows                = unique(n_rows),
  distinct_raw_hashes   = length(unique(raw_hash)),
  raw_hash_first8       = substr(raw_hash[1], 1, 8),
  distinct_c1_digests   = unique(live_digest),
  equals_snapshot       = all(live_digest == snap$sha256),
  time_median_s         = round(median(time_s), 2),
  time_min_s            = round(min(time_s), 2),
  time_max_s            = round(max(time_s), 2)
)
print(result)

dir.create("../results", showWarnings = FALSE)
writeLines(toJSON(result, auto_unbox = TRUE, pretty = TRUE),
           "../results/repeat_exports.json")

stopifnot(length(unique(raw_hash)) == 1L,
          length(unique(live_digest)) == 1L,
          result$equals_snapshot)
message("03 done")

