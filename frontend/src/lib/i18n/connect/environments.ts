export type Environment = "local" | "cloud";

export const getBackendUrl = (env: Environment) => {
  switch (env) {
    case "local":
      return "http://localhost:8000/api/v1";
    case "cloud":
      return "https://alpsdatafarm.com/api/v1";
    default:
      return "http://localhost:8000/api/v1";
  }
};