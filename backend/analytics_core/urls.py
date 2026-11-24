from django.urls import path
from .views import (
    analytics_summary,
    project_analytics,
    sampling_analytics,
    sites,
    lab_analytics,
    project_export,
    export_json,
    export_csv,
    export_xlsx,
    snapshot_collection,
    snapshot_delete,
    snapshot_verify,
)

urlpatterns = [
    path("summary/", analytics_summary),
    path("projects/", project_analytics),
    path("sampling/", sampling_analytics),
    path("sites/", sites),
    path("lab/", lab_analytics),
    path("export/", project_export, name="analytics-project-export"),
    path("export/json/", export_json, name="analytics-export-json"),
    path("export/csv/", export_csv, name="analytics-export-csv"),
    path("export/xlsx/", export_xlsx, name="analytics-export-xlsx"),
    path("snapshots/", snapshot_collection, name="analytics-snapshot-collection"),
    path("snapshots/<uuid:pk>/", snapshot_delete, name="analytics-snapshot-delete"),
    path("snapshots/<uuid:pk>/verify/", snapshot_verify, name="analytics-snapshot-verify"),
]