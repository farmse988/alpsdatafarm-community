

export type AnalyticsProject = {
  id: number;
  name: string;
  samples: number;
};

export type AnalyticsTimePoint = {
  date: string;
  value: number;
};

export type AnalyticsResponse = {
  projects_count: number;
  sites_count: number;
  samples_count: number;
  lab_results_count: number;

  samples_over_time: AnalyticsTimePoint[];

  projects: AnalyticsProject[];

  raw?: unknown;
};