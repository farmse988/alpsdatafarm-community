# .Renviron oder Session:
Sys.setenv(
  ADF_API_BASE = "http://localhost:8000/api/v1",
  ADF_EMAIL    = "yourmail@online",
  ADF_PASSWORD = "your_super_secret_pW"
)

Sys.getenv("ADF_EMAIL")


