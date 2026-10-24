// src/lib/i18n/landing/feature_icons.ts

import type { IconType } from "react-icons";

import { SiDocker, SiPython, SiPostgresql, SiOpenapiinitiative } from "react-icons/si";
import { FiShare2, FiDatabase, FiLayers } from "react-icons/fi";

export const featureIcons: Record<string, IconType> = {
  "GIS + PostGIS": SiPostgresql,
  "Data Pipelines": SiDocker,
  "API First": SiOpenapiinitiative,
  Collaboration: FiShare2,
  "Scientific Workflows": SiPython,
  "Data Access": FiDatabase,
  default: FiLayers,
};