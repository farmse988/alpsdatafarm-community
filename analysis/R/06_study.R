# study.R -- seed baseline, perturbation study, naive vs canonical hashes
# Run model.R first (creates export_df.rds and export_raw.json).
# UNTESTED SKETCH. Runtime: caret refits the final model, so one fit_cv(M2) takes
# several seconds; start with N_SEEDS <- 5 and N_REP <- 3 to check, then scale up.

source("model_core.R")

df   <- readRDS("../results/export_df.rds")
MTRY <- default_mtry(df)
N_SEEDS <- 30
N_REP   <- 20

# --- A. Baseline: run-to-run noise on UNCHANGED data -------------------------------
base <- t(sapply(1:N_SEEDS, function(sd)
  fit_cv(df, MTRY, seed = sd, models = "M2")$res["M2", ]))
base_mean <- mean(base[, "RMSE"]); base_sd <- sd(base[, "RMSE"])
cat(sprintf("Baseline M2 RMSE: mean %.2f, sd %.3f (%d seeds)\n", base_mean, base_sd, N_SEEDS))

# --- B. Perturbations (folds stay fixed; model seed fixed) --------------------------
perturb <- function(d, scenario, frac, seed) {
  set.seed(seed)
  idx <- sample(nrow(d), ceiling(frac * nrow(d)))
  switch(scenario,
         unit_error   = { d$soc[idx] <- d$soc[idx] * 10; d },
         depth_shift  = { d$depth_mid[idx] <- d$depth_mid[idx] + 10; d },
         coord_error  = { d$lat[idx] <- d$lat[idx] + rnorm(length(idx), 0, 5)
         d$lng[idx] <- d$lng[idx] + rnorm(length(idx), 0, 5); d },
         drop_records = d[-idx, ])
}

grid <- expand.grid(scenario = c("unit_error", "depth_shift", "coord_error", "drop_records"),
                    frac = c(0.01, 0.05, 0.10), rep = 1:N_REP, stringsAsFactors = FALSE)

res <- do.call(rbind, lapply(seq_len(nrow(grid)), function(i) {
  g <- grid[i, ]
  d <- perturb(df, g$scenario, g$frac, seed = 1000 + i)
  cbind(g, t(fit_cv(d, MTRY, seed = 1, models = "M2")$res["M2", ]))
}))

summary_tab <- res |>
  group_by(scenario, frac) |>
  summarise(dRMSE_mean = mean(RMSE) - base_mean,
            dRMSE_sd   = sd(RMSE),
            share_beyond_2sd_noise = mean(abs(RMSE - base_mean) > 2 * base_sd),
            .groups = "drop")
print(summary_tab)
write.csv(summary_tab, "../results/perturbation_summary.csv", row.names = FALSE)
write.csv(res, "../results/perturbation_runs.csv", row.names = FALSE)

# --- C. Naive file hash vs canonical hash --------------------------------------------
raw <- paste(readLines("../results/export_raw.json", warn = FALSE, encoding = "UTF-8"), collapse = "\n")
obj <- fromJSON(raw, simplifyVector = FALSE)
ser <- function(o, ...) as.character(toJSON(o, auto_unbox = TRUE, digits = NA,
                                            null = "null", na = "null", ...))
obj_rev <- obj
obj_rev$data <- lapply(obj$data, function(r) r[rev(names(r))])

variants <- c(as_received   = raw,
              compact       = ser(obj),
              pretty        = ser(obj, pretty = TRUE),
              keys_reversed = ser(obj_rev))

hash_tab <- data.frame(
  variant          = names(variants),
  naive_sha256     = vapply(variants, sha256_str, ""),
  canonical_sha256 = vapply(variants, function(t) sha256_str(canonical_data_json(t)), ""),
  row.names = NULL)
print(hash_tab)
cat("Distinct naive:", length(unique(hash_tab$naive_sha256)),
    "| distinct canonical:", length(unique(hash_tab$canonical_sha256)), "\n")
write.csv(hash_tab, "hash_comparison.csv", row.names = FALSE)
# If canonical hashes still differ, report it (e.g. number formatting) and consider RFC 8785.

