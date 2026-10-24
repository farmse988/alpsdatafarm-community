export const getJupyterSnippet = (base: string) => {
  const BASE = base.replace(/\/+$/, "");

  return `# Starter Notebook
import requests
import pandas as pd
import matplotlib.pyplot as plt

plt.style.use("dark_background")

BASE = "${BASE}"

# 1. Login → HttpOnly cookies
session = requests.Session()

r = session.post(
    f"{BASE}/auth/login/",
    json={
        "email": "user@mail.com",
        "password": "YOUR_PASS",
    },
)
r.raise_for_status()

# 2. Choose an accessible project
projects = session.get(f"{BASE}/projects/")
projects.raise_for_status()
print(projects.json())
PROJECT_ID = 1  # replace with a project ID from the list above

# 3. Project-scoped export
res = session.get(
    f"{BASE}/analytics/export/",
    params={"project": PROJECT_ID, "format": "json"},
)
res.raise_for_status()

payload = res.json()
df = pd.DataFrame(payload.get("data", payload if isinstance(payload, list) else []))

print(f"Dataset: {df.shape[0]} rows × {df.shape[1]} cols")

# 4. Plot
if "final_data" in df.columns and "farming_system" in df.columns:
    plot_df = df.dropna(subset=["final_data"])
    plot_df.groupby("farming_system")["final_data"].mean().plot(
        kind="bar",
        title="Mean Final Data by Farming System",
        figsize=(10, 5),
    )
    plt.tight_layout()
    plt.show()
else:
    print(df.head())
`;
};