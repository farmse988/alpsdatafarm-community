import { getBackendUrl, Environment } from "../../lib/i18n/connect/environments";

export const getCodeSnippets = (env: Environment) => {
  // BASE should end with .../api/v1 (without a trailing slash).
  const BASE = getBackendUrl(env).replace(/\/+$/, "");

  return {
    Python: `import requests
import pandas as pd

BASE = "${BASE}"

s = requests.Session()

# 1. Login → HttpOnly cookies
r = s.post(f"{BASE}/auth/login/", json={
    "email": "user@mail.com",
    "password": "YOUR_PASS",
})
r.raise_for_status()

# 2. Optional: session check
me = s.get(f"{BASE}/auth/me/")
me.raise_for_status()
print(me.json())

# 3. Choose a project you can access and export only that project
projects = s.get(f"{BASE}/projects/")
projects.raise_for_status()
print(projects.json())
PROJECT_ID = 1  # replace with a project ID from the list above

res = s.get(
    f"{BASE}/analytics/export/",
    params={"project": PROJECT_ID, "format": "json"},
)
res.raise_for_status()

payload = res.json()
df = pd.DataFrame(payload.get("data", payload if isinstance(payload, list) else []))
print(df.head())`,

    R: `library(httr)
library(jsonlite)

BASE <- "${BASE}"

# Session holds cookies
s <- handle(BASE)

login <- POST(
  paste0(BASE, "/auth/login/"),
  body = list(email = "user@mail.com", password = "YOUR_PASS"),
  encode = "json",
  handle = s
)
stop_for_status(login)

projects <- GET(paste0(BASE, "/projects/"), handle = s)
stop_for_status(projects)
print(content(projects, as = "parsed"))

project_id <- 1 # replace with a project ID from the list above
export <- GET(
  paste0(BASE, "/analytics/export/"),
  query = list(project = project_id, format = "json"),
  handle = s
)
stop_for_status(export)

payload <- content(export, as = "parsed")
df <- as.data.frame(payload$data)
print(head(df))`,

    curl: `# 1. Login (save cookies)
curl -c cookies.txt -s -X POST "${BASE}/auth/login/" \\
  -H "Content-Type: application/json" \\
  -d '{"email":"user@mail.com","password":"YOUR_PASS"}'

# 2. List your accessible projects and choose an ID
curl -b cookies.txt -s "${BASE}/projects/"

# 3. Export one project (replace PROJECT_ID)
curl -b cookies.txt -s "${BASE}/analytics/export/?project=PROJECT_ID&format=json"`,
  };
};

export const CODE_SNIPPETS = getCodeSnippets("local");