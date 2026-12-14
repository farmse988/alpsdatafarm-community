

from projects.models import Project  # nur falls woanders noch gebraucht
from geo.models import Site
from sampling.models import FieldSoilSample
from lab.models import LabAnalysis
from projects.access import readable_projects


class AnalyticsQueryService:

    def __init__(self, user):
        self.user = user
        self._build_scope()

    def _build_scope(self):
        # Eine Definition von "darf lesen" — owner / access / member
        self.projects = readable_projects(self.user)

        self.sites = Site.objects.filter(
            project__in=self.projects
        ).select_related("project", "farming_system")

        self.samples = FieldSoilSample.objects.filter(
            site__project__in=self.projects
        ).select_related("site", "site__project")

        self.lab_results = LabAnalysis.objects.filter(
            field_soil_sample__site__project__in=self.projects
        ).select_related(
            "field_soil_sample",
            "field_soil_sample__site",
            "field_soil_sample__site__project",
            "analysis_type",
        )