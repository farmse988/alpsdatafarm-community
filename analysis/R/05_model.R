# model.R -- SOC modelling from the project-scoped API export
# UNTESTED SKETCH: based on your console session; run and check the numbers.

library(httr); library(ggplot2); library(ggpubr)
source("model_core.R")

# --- 0. Config -----------------------------------------------------------------
BASE       <- Sys.getenv("ADF_API_BASE", "http://localhost:8000/api/v1")
EMAIL      <- Sys.getenv("ADF_EMAIL")
PASSWORD   <- Sys.getenv("ADF_PASSWORD")
PROJECT_ID <- as.integer(Sys.getenv("ADF_PROJECT_ID", "44"))   # defined BEFORE use
stopifnot(nzchar(EMAIL), nzchar(PASSWORD))

s <- handle(BASE)
stop_for_status(POST(paste0(BASE, "/auth/login/"),
                     body = list(email = EMAIL, password = PASSWORD),
                     encode = "json", handle = s))

# --- 1. Export + data-state hash -------------------------------------------------
r <- GET(paste0(BASE, "/analytics/export/"), query = list(project = PROJECT_ID), handle = s)
stop_for_status(r)
export_txt <- content(r, as = "text", encoding = "UTF-8")
writeLines(export_txt, "export_raw.json")          # CHANGED: keep the exact payload
export_sha256 <- sha256_str(canonical_data_json(export_txt))

payload  <- fromJSON(export_txt)
n_export <- if (!is.null(payload$count)) payload$count else nrow(payload$data)
message("Export rows: ", n_export, " | SHA-256: ", export_sha256)

# CHANGED: compare with the platform. Create a snapshot of project PROJECT_ID in the
# UI (or API) NOW and check that its digest equals export_sha256. If it does, the R
# code reproduces the server digest (cross-language verification). If not, report it.

# --- 2. Prepare, folds ---------------------------------------------------------------
df <- prepare_export(as.data.frame(payload$data))
df <- make_folds(df)                                 # folds fixed from here on
saveRDS(df, "export_df.rds")
message("Modelling rows: ", nrow(df))

# --- 3. Models: fixed hyperparameters, no tuning ---------------------------------
MTRY <- default_mtry(df)                             # CHANGED (was tuneGrid 1:3 / 2:4)
message("Fixed mtry: M1 = ", MTRY[["M1"]], ", M2 = ", MTRY[["M2"]])
fit <- fit_cv(df, MTRY, seed = 1, importance = "permutation")
print(round(fit$res, 2))                             # new Table 6 values

pred_xy <- fit$fits$M2$pred
m_main  <- fit$fits$M1$model

# --- 4. Figure data ------------------------------------------------------------------
plot_df <- data.frame(obs = df$soc, pred = pred_xy, landuse = df$landuse) |>
  filter(!is.na(obs), !is.na(pred))
lims  <- range(c(plot_df$obs, plot_df$pred), na.rm = TRUE)
rmse2 <- sqrt(mean((plot_df$obs - plot_df$pred)^2))
r2_2  <- 1 - sum((plot_df$obs - plot_df$pred)^2) / sum((plot_df$obs - mean(plot_df$obs))^2)

rng  <- quantile(df$depth_mid, c(0.05, 0.95), na.rm = TRUE)
grid <- expand.grid(depth_mid = seq(rng[1], rng[2], length.out = 40),
                    landuse   = levels(df$landuse))
grid$soc_pred <- expm1(predict(m_main, newdata = grid))

landuse_cols <- setNames(c("#1b9e77", "#d95f02", "#7570b3", "#e7298a", "#66a61e")[
  seq_along(levels(df$landuse))], levels(df$landuse))

p_a <- ggplot(grid, aes(depth_mid, soc_pred, colour = landuse)) +
  geom_line(linewidth = 0.9) +
  scale_colour_manual(values = landuse_cols, name = "Vegetation") +
  labs(x = "Horizon mid-depth (cm)", y = expression(Predicted~SOC~(g~kg^{-1}))) +
  theme_pubr() +
  theme(legend.position = "right", panel.grid.minor = element_blank(),
        axis.title = element_text(size = 12, face = "bold"), aspect.ratio = 1)

p_b <- ggplot(plot_df, aes(obs, pred, colour = landuse)) +
  geom_abline(slope = 1, intercept = 0, colour = "grey40", linewidth = 0.4) +
  geom_point(alpha = 0.4, size = 1.3) +
  scale_colour_manual(values = landuse_cols, name = "Vegetation") +
  labs(x = expression(Observed~SOC~(g~kg^{-1})), y = expression(Predicted~SOC~(g~kg^{-1}))) +
  annotate("text", x = lims[1], y = lims[2], hjust = 0, vjust = 1, size = 3.5,
           label = sprintf("RMSE = %.1f g/kg\nR² = %.2f", rmse2, r2_2)) +
  theme_pubr() +
  theme(legend.position = "none", panel.grid.minor = element_blank(),
        axis.title = element_text(size = 12, face = "bold"), aspect.ratio = 1)

p_final <- ggarrange(p_a, p_b, labels = c("a)", "b)"),
                     font.label = list(size = 12, face = "bold"),
                     ncol = 2, align = "hv", common.legend = TRUE, legend = "right")
print(p_final)

ggsave("fig_soc_model_ab.pdf", p_final, width = 300, height = 120, units = "mm", device = cairo_pdf)

message(sprintf(paste0(
  "SOC modelling from the project-scoped API export (n = %d; SHA-256 = %s). ",
  "(a) Partial-dependence-style curves from model M1 (depth x vegetation). ",
  "(b) Observed vs. spatially cross-validated predictions from model M2 ",
  "(depth x vegetation + coordinates). Fixed hyperparameters: %d trees, ",
  "min.node.size = %d, mtry = %d (M1) / %d (M2)."),
  n_export, export_sha256, HP$num.trees, HP$min.node.size, MTRY[["M1"]], MTRY[["M2"]]))

