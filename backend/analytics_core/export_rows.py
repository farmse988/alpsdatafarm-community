from collections import defaultdict

EMPTY_ANALYSIS = {
    "analysis_type": None, "method": None, "unit": None,
    "raw_data": None, "final_data": None,
    "analysis_date": None, "comment": None,
}

def export_rows(service, project_id=None):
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

    rows = []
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