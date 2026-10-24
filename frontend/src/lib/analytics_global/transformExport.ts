// lib/analytics/transformExport.ts

export function transformExport(rows: any[]) {
  if (!rows) return { samples_over_time: [], projects: [] };

  // -------------------------
  // 1. TIME SERIES
  // -------------------------
  const timeMap = new Map();

  rows.forEach((r) => {
    const date = r.sampling_date;
    if (!date) return;

    timeMap.set(date, (timeMap.get(date) || 0) + 1);
  });

  const samples_over_time = Array.from(timeMap.entries()).map(
    ([date, value]) => ({
      date,
      value,
    })
  );

  // -------------------------
  // 2. PROJECT AGGREGATION
  // -------------------------
  const projectMap = new Map();

  rows.forEach((r) => {
    const p = r.project;
    if (!p) return;

    projectMap.set(p, (projectMap.get(p) || 0) + 1);
  });

  const projects = Array.from(projectMap.entries()).map(
  ([name, samples], index) => ({
    id: index,
    name,
    samples,
  })
);

  return {
    samples_over_time,
    projects,
  };
}