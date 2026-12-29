# =========================
# Django core
# =========================
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.http import HttpResponse

# =========================
# DRF
# =========================
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

# =========================
# Standard libs
# =========================
import io

import pandas as pd

# =========================
# Project apps
# =========================
from geo.models import Site
from lab.models import LabAnalysis
from sampling.models import FieldSoilSample

from .models import Snapshot
from .export_rows import export_rows
from .services import AnalyticsQueryService
from .snapshot_service import create_snapshot, verify_snapshot
from projects.access import readable_projects, writable_projects
from .export_safety import neutralize_spreadsheet_formulas

# =========================
# summary view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def analytics_summary(request):
    service = AnalyticsQueryService(request.user)

    return Response({
        "projects_count": service.projects.count(),
        "sites_count": service.sites.count(),
        "samples_count": service.samples.count(),
        "lab_results_count": service.lab_results.count(),
    })


# =========================
# project view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def project_analytics(request):
    service = AnalyticsQueryService(request.user)

    data = [
        {
            "id": project.id,
            "name": project.name,
            "samples": FieldSoilSample.objects.filter(
                site__project=project
            ).count(),
            "is_owner": project.owner_id == request.user.id,
        }
        for project in service.projects
    ]

    return Response(data)

# =========================
# sampling view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def sampling_analytics(request):
    service = AnalyticsQueryService(request.user)

    data = (
        service.samples
        .annotate(date=TruncDate("sampling_date"))
        .values("date")
        .annotate(value=Count("id"))
        .order_by("date")
    )

    return Response({
        "samples_over_time": list(data),
    })


# =========================
# sites view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def sites(request):
    service = AnalyticsQueryService(request.user)

    sites_qs = (
        service.sites
        .select_related("project", "farming_system")
        .distinct()
    )

    data = []
    for s in sites_qs:
        is_owner = s.project.owner_id == request.user.id
        data.append({
            "id": s.id,
            "name": s.name,
            "lat": s.lat,
            "lng": s.lng,
            "is_owner": is_owner,
            "access": "owner" if is_owner else "shared",
            "project": s.project.name,
            "farming_system": (
                s.farming_system.name if s.farming_system else None
            ),
        })

    return Response(data)




# =========================
# Lab analytics view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def lab_analytics(request):
    service = AnalyticsQueryService(request.user)

    qs = service.lab_results.select_related(
        "analysis_type",
        "field_soil_sample",
        "field_soil_sample__site",
    )

    data = [
        {
            "sample_id": lab.field_soil_sample_id,
            "analysis_type": lab.analysis_type.name,
            "method": lab.analysis_type.method,
            "unit": lab.analysis_type.unit,
            "final_data": lab.final_data,
        }
        for lab in qs
    ]

    return Response(data)

# =========================
# project export view
#
# Rows come from export_rows(), the same function that the snapshot
# service uses. Export endpoint and snapshots therefore share one
# code path.
# =========================

EXPORT_FORMATS = {"json", "csv", "xlsx"}


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def project_export(request):
    export_format = request.GET.get("format", "json")
    if export_format not in EXPORT_FORMATS:
        return Response({"error": "invalid format"}, status=400)

    service = AnalyticsQueryService(request.user)

    project_id = None
    raw = request.GET.get("project")
    if raw:
        if not raw.isdigit():
            return Response({"error": "invalid project id"}, status=400)
        project_id = int(raw)
        if not service.projects.filter(pk=project_id).exists():
            return Response({"error": "project not found"}, status=404)

    rows = export_rows(service, project_id)  # unverändert

    if export_format == "json":
        return Response({"count": len(rows), "data": rows})

    # CSV / XLSX only — copy + neutralize
    safe_rows = neutralize_spreadsheet_formulas(rows)
    df = pd.DataFrame(safe_rows)

    if export_format == "csv":
        buffer = io.StringIO()
        df.to_csv(buffer, index=False, encoding="utf-8")
        response = HttpResponse(buffer.getvalue(), content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="export.csv"'
        return response

    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="export")
    buffer.seek(0)
    response = HttpResponse(
        buffer.getvalue(),
        content_type=(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ),
    )
    response["Content-Disposition"] = 'attachment; filename="export.xlsx"'
    return response



# =========================
# Legacy exports (unchanged)
# =========================

def build_export_rows(user):
    samples = FieldSoilSample.objects.select_related(
        "site",
        "site__project",
        "site__farming_system",
        "depth",
        "soil_sample_type"
    ).filter(site__project__owner=user)

    rows = []

    for s in samples:
        analyses = LabAnalysis.objects.filter(
            field_soil_sample=s
        ).select_related("analysis_type")

        base = {
            "project": s.site.project.name,
            "site": s.site.name,
            "lat": s.site.lat,
            "lng": s.site.lng,
            "sample_id": s.id,
            "sample_type": s.soil_sample_type.name,
            "depth": s.depth.label if s.depth else None,
            "sampling_date": s.sampling_date,
            "lab_id": s.lab_id,
        }

        if analyses.exists():
            for a in analyses:
                rows.append({
                    **base,
                    "analysis_type": a.analysis_type.name,
                    "method": a.analysis_type.method,
                    "unit": a.analysis_type.unit,
                    "final_data": a.final_data,
                })
        else:
            rows.append({
                **base,
                "analysis_type": None,
                "method": None,
                "unit": None,
                "final_data": None,
            })

    return rows


# JSON EXPORT
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_json(request):
    rows = build_export_rows(request.user)

    return Response({
        "count": len(rows),
        "data": rows
    })


# CSV EXPORT
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_csv(request):
    rows = neutralize_spreadsheet_formulas(build_export_rows(request.user))
    df = pd.DataFrame(rows)
    buffer = io.StringIO()
    df.to_csv(buffer, index=False, encoding="utf-8")
    response = HttpResponse(buffer.getvalue(), content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="export.csv"'
    return response


# XLSX EXPORT (OPENPYXL ONLY)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_xlsx(request):
    rows = neutralize_spreadsheet_formulas(build_export_rows(request.user))
    df = pd.DataFrame(rows)
    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="export")
    buffer.seek(0)
    return HttpResponse(
        buffer.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": 'attachment; filename="export.xlsx"'},
    )


# =========================
# Snapshots
# =========================

def _snapshot_payload(snap):
    return {
        "id": str(snap.id),
        "project": snap.project_id,
        "n_rows": snap.n_rows,
        "sha256": snap.sha256,
        "canonicalization_version": snap.canonicalization_version,
        "created_at": snap.created_at,
    }


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def snapshot_collection(request):
    """
    GET  /analytics/snapshots/?project=<id>   list snapshots the user may see
    POST /analytics/snapshots/                create a snapshot {"project": <id>}
    """
    if request.method == "GET":
        service = AnalyticsQueryService(request.user)
        qs = Snapshot.objects.filter(project__in=service.projects)

        raw = request.GET.get("project")
        if raw:
            if not raw.isdigit():
                return Response({"error": "invalid project id"}, status=400)
            qs = qs.filter(project_id=int(raw))

        return Response([
            _snapshot_payload(s) for s in qs.order_by("-created_at")
        ])

    # POST: create
    project_id = request.data.get("project")
    if not project_id or not str(project_id).isdigit():
        return Response({"error": "project id required"}, status=400)

    project_id = int(project_id)
    readable = readable_projects(request.user)
    if readable.filter(pk=project_id).exists():
        if not writable_projects(request.user).filter(pk=project_id).exists():
            return Response(
                {"error": "write access to the project is required"},
                status=403,
            )
    else:
        return Response({"error": "project not found"}, status=404)

    snap = create_snapshot(user=request.user, project_id=project_id)
    if snap is None:
        return Response({"error": "project not found"}, status=404)

    return Response(_snapshot_payload(snap), status=201)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def snapshot_delete(request, pk):
    """DELETE /analytics/snapshots/<uuid>/   owner only"""
    snap = Snapshot.objects.select_related("project").filter(pk=pk).first()
    service = AnalyticsQueryService(request.user)

    # unknown and foreign snapshots get the same answer (no leak)
    if snap is None or not service.projects.filter(pk=snap.project_id).exists():
        return Response({"error": "not found"}, status=404)

    if snap.project.owner_id != request.user.id:
        return Response(
            {"error": "only the project owner can delete snapshots"},
            status=403,
        )

    snap.file.delete(save=False)
    snap.delete()
    return Response(status=204)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def snapshot_verify(request, pk):
    result = verify_snapshot(user=request.user, snapshot_id=pk)
    if result is None:
        return Response({"error": "not found"}, status=404)
    return Response(result)