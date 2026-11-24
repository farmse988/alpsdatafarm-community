# model_core.R -- shared functions for model.R and study.R
# UNTESTED SKETCH (no R available when written): run, fix errors, check numbers.

library(dplyr); library(caret); library(ranger); library(jsonlite); library(digest)

# Fixed hyperparameters, chosen a priori, NO tuning (report these in the paper).
HP <- list(num.trees = 300, min.node.size = 5, splitrule = "variance")

FORMULAS <- list(
  M1 = soc_log ~ depth_mid * landuse,
  M2 = soc_log ~ depth_mid * landuse + lat + lng
)

# --- data-state hash (same canonicalisation as before) ------------------------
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
sha256_str <- function(s) digest(as.character(s), algo = "sha256", serialize = FALSE)

# --- preparation ---------------------------------------------------------------
prepare_export <- function(df) {
  df |>
    mutate(
      soc       = as.numeric(final_data),
      top       = as.numeric(sub("-.*", "", depth)),
      bot       = as.numeric(sub("^[0-9.]+-([0-9.]+).*", "\\1", depth)),
      depth_mid = (top + bot) / 2,
      landuse   = factor(farming_system),
      lat       = as.numeric(site_lat),
      lng       = as.numeric(site_lng)
    ) |>
    filter(!is.na(soc), !is.na(depth_mid), !is.na(lat), !is.na(lng),
           !is.na(landuse), depth_mid >= 0, depth_mid <= 100)
}

# Spatial block folds, computed ONCE on the original data and then kept fixed
make_folds <- function(df, seed = 1) {
  set.seed(seed)
  df$block <- paste(floor(df$lat / 10), floor(df$lng / 10))
  blocks <- unique(df$block)
  fold_of_block <- setNames(sample(rep(1:5, length.out = length(blocks))), blocks)
  df$fold <- unname(fold_of_block[df$block])
  df
}

for (nm in names(FORMULAS)) {
  d <- df; d$soc_log <- log1p(d$soc)
  cat(nm, "p =", ncol(model.matrix(FORMULAS[[nm]], d)) - 1, "\n")
}
cat("Blocks:", length(unique(df$block)), "\n")
print(round(rng, 1))   # 5.-95. Perzentil der Tiefe, nach Berechnung von rng

# mtry fixed a priori: ranger default floor(sqrt(p)), p = number of model columns
default_mtry <- function(d) {
  d$soc_log <- log1p(d$soc)
  sapply(FORMULAS, function(f) max(1, floor(sqrt(ncol(model.matrix(f, d)) - 1))))
}

metrics <- function(obs, pred) {
  c(RMSE = sqrt(mean((obs - pred)^2, na.rm = TRUE)),
    MAE  = mean(abs(obs - pred), na.rm = TRUE),
    R2   = 1 - sum((obs - pred)^2, na.rm = TRUE) /
      sum((obs - mean(obs, na.rm = TRUE))^2, na.rm = TRUE))
}

# --- CV fit with fixed hyperparameters -----------------------------------------
fit_cv <- function(d, mtry, seed = 1, importance = "none", models = c("M1", "M2")) {
  d$soc_log <- log1p(d$soc)
  index    <- lapply(1:5, function(k) which(d$fold != k))
  indexOut <- lapply(1:5, function(k) which(d$fold == k))
  names(index) <- names(indexOut) <- paste0("Fold", 1:5)
  ctrl <- trainControl(method = "cv", number = 5, index = index,
                       indexOut = indexOut, savePredictions = "final")
  
  pred0 <- numeric(nrow(d))
  for (k in 1:5) pred0[indexOut[[k]]] <- mean(d$soc[index[[k]]])
  res <- list(M0_mean = metrics(d$soc, pred0))
  fits <- list()
  
  for (nm in models) {
    set.seed(seed)
    m <- train(FORMULAS[[nm]], data = d, method = "ranger", trControl = ctrl,
               tuneGrid = data.frame(mtry = mtry[[nm]], splitrule = HP$splitrule,
                                     min.node.size = HP$min.node.size),
               num.trees = HP$num.trees, importance = importance)
    p  <- m$pred
    pr <- rep(NA_real_, nrow(d))
    pr[p$rowIndex] <- expm1(p$pred)
    res[[nm]] <- metrics(d$soc, pr)
    fits[[nm]] <- list(model = m, pred = pr)
  }
  list(res = do.call(rbind, res), fits = fits)
}

