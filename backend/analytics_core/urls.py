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
    snapshot_create,
    snapshot_verify,
)

urlpatterns = [
    path("summary/", analytics_summary),
    path("projects/", project_analytics),
    path("sampling/", sampling_analytics),
    path("sites/", sites),
    path("lab/", lab_analytics),
    path("export/", project_export, name="analytics-project-export"),

    #  NEW EXPORT API specific data fomat and filters
    path("export/json/", export_json, name="analytics-export-json"),
    path("export/csv/", export_csv, name="analytics-export-csv"),
    path("export/xlsx/", export_xlsx, name="analytics-export-xlsx"),


    path("snapshots/", snapshot_create, name="analytics-snapshot-create"),
    path("snapshots/<uuid:pk>/verify/", snapshot_verify),
    
]