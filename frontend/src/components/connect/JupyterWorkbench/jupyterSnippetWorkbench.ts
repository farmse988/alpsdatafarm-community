const BACKEND_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

function asList(expr: string) {
  // Note for notebooks: DRF may return a list or { results: [...] }.
  return expr;
}

export const NOTEBOOKS: Record<
  "Python" | "R",
  {
    label: string;
    color: string;
    cells: { type: string; label?: string; content: string }[];
  }
> = {
  Python: {
    label: "Python",
    color: "text-blue-400",
    cells: [
      {
        type: "markdown",
        content:
          "## 🌱 AlpsDataFarm — Python Starter Notebook\nExample notebook for your own Jupyter environment. It connects to the API with HttpOnly cookie JWT authentication; no hosted JupyterHub is included.",
      },
      {
        type: "code",
        label: "1. Authentication",
        content: `import requests
import pandas as pd
import matplotlib.pyplot as plt
import geopandas as gpd
from shapely.geometry import Point

plt.style.use("dark_background")

BASE = "${BACKEND_URL}"
session = requests.Session()

# Login → HttpOnly cookies
r = session.post(
    f"{BASE}/auth/login/",
    json={"email": "user@example.com", "password": "YOUR_PASS"},
)
r.raise_for_status()
print("✅ Authenticated")`,
      },
      {
        type: "code",
        label: "2. Projekt-Export laden",
        content: `projects_response = session.get(f"{BASE}/projects/")
projects_response.raise_for_status()
print(projects_response.json())

PROJECT_ID = 1  # replace with a project ID from the list above
res = session.get(
    f"{BASE}/analytics/export/",
    params={"project": PROJECT_ID, "format": "json"},
)
res.raise_for_status()
payload = res.json()
df = pd.DataFrame(payload.get("data", []))

print(f"Dataset: {df.shape[0]} rows × {df.shape[1]} cols")
print(df.dtypes)
df.head()`,
      },
      {
        type: "code",
        label: "3. Einzelne Endpoints",
        content: `def to_df(payload):
    if isinstance(payload, list):
        return pd.DataFrame(payload)
    if isinstance(payload, dict) and "results" in payload:
        return pd.DataFrame(payload["results"])
    return pd.DataFrame(payload)

sites = to_df(session.get(f"{BASE}/sites/").json())
lab = to_df(session.get(f"{BASE}/lab/analyses/").json())
samples = to_df(session.get(f"{BASE}/sampling/samples/").json())

print(f"Sites: {len(sites)} | Lab: {len(lab)} | Samples: {len(samples)}")`,
      },
      {
        type: "code",
        label: "4. Analyse — Mittelwerte je Farming System",
        content: `if {"farming_system", "analysis_type", "final_data"}.issubset(df.columns):
    result = (
        df.groupby(["farming_system", "analysis_type"])["final_data"]
        .agg(["mean", "std", "count"])
        .round(3)
        .reset_index()
    )
    print(result)
else:
    print(df.head())`,
      },
      {
        type: "code",
        label: "5. Visualisierung",
        content: `if "final_data" in df.columns and "farming_system" in df.columns:
    fig, axes = plt.subplots(1, 2, figsize=(14, 5))
    df.boxplot(column="final_data", by="farming_system", ax=axes[0], grid=False)
    axes[0].set_title("Final Data by Farming System")
    axes[0].set_xlabel("")
    if "analysis_type" in df.columns:
        df["analysis_type"].value_counts().plot(
            kind="bar", ax=axes[1], color="limegreen", alpha=0.8
        )
        axes[1].set_title("Analyses by Type")
        axes[1].tick_params(axis="x", rotation=45)
    plt.tight_layout()
    plt.show()
else:
    print("Skip plot — expected columns missing")`,
      },
      {
        type: "code",
        label: "6. Geo — Sites auf Karte",
        content: `# Adjust columns as needed: lat/lng or latitude/longitude
lat_col = "lat" if "lat" in sites.columns else "latitude"
lng_col = "lng" if "lng" in sites.columns else "longitude"

if lat_col in sites.columns and lng_col in sites.columns:
    gdf = gpd.GeoDataFrame(
        sites,
        geometry=[Point(row[lng_col], row[lat_col]) for _, row in sites.iterrows()],
        crs="EPSG:4326",
    )
    ax = gdf.plot(figsize=(10, 7), color="limegreen", markersize=80, alpha=0.8)
    ax.set_title("Site Locations")
    ax.set_facecolor("#111")
    plt.tight_layout()
    plt.show()
else:
    print(sites.head())`,
      },
    ],
  },

  R: {
    label: "R",
    color: "text-cyan-400",
    cells: [
      {
        type: "markdown",
        content:
          "## 🌱 AlpsDataFarm — R Starter Notebook\nExample notebook for your own Jupyter environment. It connects to the API with HttpOnly cookie JWT authentication; no hosted JupyterHub is included.",
      },
      {
        type: "code",
        label: "1. Packages & Authentication",
        content: `library(httr)
library(jsonlite)
library(dplyr)
library(ggplot2)
library(sf)

BASE <- "${BACKEND_URL}"
s <- handle(BASE)

login <- POST(
  paste0(BASE, "/auth/login/"),
  body = list(email = "user@example.com", password = "YOUR_PASS"),
  encode = "json",
  handle = s
)
stop_for_status(login)
cat("✅ Authenticated\\n")`,
      },
      {
        type: "code",
        label: "2. Projekt-Export laden",
        content: `projects <- GET(paste0(BASE, "/projects/"), handle = s)
stop_for_status(projects)
print(content(projects, as = "parsed"))

project_id <- 1 # replace with a project ID from the list above
export <- GET(
  paste0(BASE, "/analytics/export/"),
  query = list(project = project_id, format = "json"),
  handle = s
)
stop_for_status(export)

df <- content(export, "text", encoding = "UTF-8") |>
  fromJSON() |>
  _[["data"]] |>
  as.data.frame()

cat("Dataset:", nrow(df), "rows ×", ncol(df), "cols\\n")
glimpse(df)`,
      },
      {
        type: "code",
        label: "3. Einzelne Endpoints",
        content: `load_endpoint <- function(path) {
  r <- GET(paste0(BASE, path), handle = s)
  stop_for_status(r)
  payload <- content(r, "text", encoding = "UTF-8") |> fromJSON()
  if (!is.null(payload$results)) as.data.frame(payload$results)
  else as.data.frame(payload)
}

sites   <- load_endpoint("/sites/")
lab     <- load_endpoint("/lab/analyses/")
samples <- load_endpoint("/sampling/samples/")

cat("Sites:", nrow(sites),
    "| Lab:", nrow(lab),
    "| Samples:", nrow(samples), "\\n")`,
      },
      {
        type: "code",
        label: "4. Analyse — Mittelwerte je Farming System",
        content: `result <- df |>
  group_by(farming_system, analysis_type) |>
  summarise(
    mean_val = mean(final_data, na.rm = TRUE),
    sd_val   = sd(final_data, na.rm = TRUE),
    n        = n(),
    .groups  = "drop"
  ) |>
  arrange(desc(mean_val))

print(result)`,
      },
      {
        type: "code",
        label: "5. Visualisierung",
        content: `ggplot(df, aes(x = farming_system, y = final_data, fill = farming_system)) +
  geom_boxplot(alpha = 0.7) +
  theme_minimal(base_size = 13) +
  labs(title = "Final Data by Farming System", x = NULL, y = "Final Data")`,
      },
      {
        type: "code",
        label: "6. Geo — Sites auf Karte",
        content: `library(leaflet)

# Adjust columns as needed.
lng_col <- if ("lng" %in% names(sites)) "lng" else "longitude"
lat_col <- if ("lat" %in% names(sites)) "lat" else "latitude"

sites_sf <- st_as_sf(sites, coords = c(lng_col, lat_col), crs = 4326)

leaflet(sites_sf) %>%
  addTiles() %>%
  addMarkers(popup = ~as.character(name))
`,
      },
    ],
  },
};

export const INSTALL: Record<"Python" | "R", string> = {
  Python: "pip install requests pandas matplotlib geopandas shapely",
  R: `install.packages(c("httr", "jsonlite", "dplyr", "ggplot2", "sf", "leaflet"))`,
};