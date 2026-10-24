# =========================
# Django core
# =========================
from django.db import models
from django.db.models import Count
from django.db.models.functions import TruncDate
from django.http import HttpResponse
from django.db.models import Q

# =========================
# DRF
# =========================
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

# =========================
# Standard libs
# =========================
import pandas as pd
import io

# =========================
# Project apps
# =========================
from .services import AnalyticsQueryService
from projects.models import Project
from geo.models import Site
from sampling.models import FieldSoilSample
from lab.models import LabAnalysis



from .services import AnalyticsQueryService
from analytics_core.snapshot_service import create_snapshot, verify_snapshot
from analytics_core.export_rows import export_rows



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
            "is_owner": project.owner_id == request.user.id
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

    data = (
        FieldSoilSample.objects
        .filter(site__project__owner=request.user)
        .annotate(date=TruncDate("sampling_date"))
        .values("date")
        .annotate(value=Count("id"))
        .order_by("date")
    )

    return Response({
        "samples_over_time": list(data)
    })



# =========================
# sites view
# =========================


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from geo.models import Site


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def sites(request):

    sites_qs = (
        Site.objects
        .filter(
            project__owner=request.user
        )
        .select_related("project", "farming_system")
    ) | (
        Site.objects
        .filter(
            project__members__user=request.user
        )
        .select_related("project", "farming_system")
    )

    sites_qs = sites_qs.distinct()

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
            "farming_system": s.farming_system.name if s.farming_system else None
        })

    return Response(data)


# =========================
# project export view
# =========================

from collections import defaultdict

EXPORT_FORMATS = {"json", "csv", "xlsx"}
EMPTY_ANALYSIS = {
    "analysis_type": None, "method": None, "unit": None,
    "raw_data": None, "final_data": None,
    "analysis_date": None, "comment": None,
}


def _export_rows(service, project_id=None):
    samples = service.samples
    analyses = service.lab_results
    if project_id is not None:
        samples = samples.filter(site__project_id=project_id)
        analyses = analyses.filter(field_soil_sample__site__project_id=project_id)

    samples = samples.select_related(
        "site", "site__project", "site__farming_system",
        "depth", "soil_sample_type",
    ).order_by("site__project_id", "site_id", "id")

    by_sample = defaultdict(list)
    for a in analyses.select_related("analysis_type").order_by("id"):
        by_sample[a.field_soil_sample_id].append(a)

    
    rows = export_rows(service, project_id)

    for s in samples:
        base = {
            "project": s.site.project.name,
            "site": s.site.name,
            "site_lat": s.site.lat,
            "site_lng": s.site.lng,
            "farming_system": s.site.farming_system.name if s.site.farming_system else None,
            "sample_id": s.id,
            "sample_type": s.soil_sample_type.name,
            "depth": s.depth.label if s.depth else None,
            "sampling_date": s.sampling_date,
            "lab_id": s.lab_id,
        }
        found = by_sample.get(s.id)
        if found:
            for a in found:
                rows.append({
                    **base,
                    "analysis_type": a.analysis_type.name,
                    "method": a.analysis_type.method,
                    "unit": a.analysis_type.unit,
                    "raw_data": a.raw_data,
                    "final_data": a.final_data,
                    "analysis_date": a.date,
                    "comment": a.comment,
                })
        else:
            rows.append({**base, **EMPTY_ANALYSIS})
    return rows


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
        # unbekannt ODER ohne Berechtigung: gleiche Antwort, kein Leak
        if not service.projects.filter(pk=project_id).exists():
            return Response({"error": "project not found"}, status=404)

    rows = _export_rows(service, project_id)

    if export_format == "json":
        return Response({"count": len(rows), "data": rows})

    df = pd.DataFrame(rows)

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
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    response["Content-Disposition"] = 'attachment; filename="export.xlsx"'
    return response


####========================
# Lab analytics view
# =========================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def lab_analytics(request):

    qs = LabAnalysis.objects.filter(
        field_soil_sample__site__project__owner=request.user
    ).select_related(
        "analysis_type",
        "field_soil_sample",
        "field_soil_sample__site"
    )

    data = [
        {
            "sample_id": l.field_soil_sample.id,
            "analysis_type": l.analysis_type.name,
            "method": l.analysis_type.method,
            "unit": l.analysis_type.unit,
            "final_data": l.final_data,
        }
        for l in qs
    ]

    return Response(data)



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


# =========================
# JSON EXPORT
# =========================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_json(request):
    rows = build_export_rows(request.user)

    return Response({
        "count": len(rows),
        "data": rows
    })


# =========================
# CSV EXPORT
# =========================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_csv(request):
    rows = build_export_rows(request.user)

    df = pd.DataFrame(rows)

    buffer = io.StringIO()
    df.to_csv(buffer, index=False)

    response = HttpResponse(buffer.getvalue(), content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="export.csv"'
    return response


# =========================
# XLSX EXPORT (OPENPYXL ONLY)
# =========================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_xlsx(request):
    rows = build_export_rows(request.user)
    df = pd.DataFrame(rows)

    buffer = io.BytesIO()

    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="export")

    buffer.seek(0)

    return HttpResponse(
        buffer.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": 'attachment; filename="export.xlsx"'
        }
    )





@api_view(["POST"])
@permission_classes([IsAuthenticated])
def snapshot_create(request):
    project_id = request.data.get("project")
    if not project_id or not str(project_id).isdigit():
        return Response({"error": "project id required"}, status=400)
    project_id = int(project_id)

    snap = create_snapshot(user=request.user, project_id=project_id)
    if snap is None:
        return Response({"error": "project not found"}, status=404)

    return Response(
        {
            "id": str(snap.id),
            "project": snap.project_id,
            "n_rows": snap.n_rows,
            "sha256": snap.sha256,
            "canonicalization_version": snap.canonicalization_version,
            "created_at": snap.created_at,
        },
        status=201,
    )





@api_view(["POST"])
@permission_classes([IsAuthenticated])
def snapshot_verify(request, pk):
    result = verify_snapshot(user=request.user, snapshot_id=pk)
    if result is None:
        return Response({"error": "not found"}, status=404)
    return Response(result)