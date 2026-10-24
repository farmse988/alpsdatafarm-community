
from projects.models import Project
from geo.models import Site
from sampling.models import FieldSoilSample
from lab.models import LabAnalysis


class AnalyticsQueryService:

    def __init__(self, user):
        self.user = user
        self._build_scope()

    def _build_scope(self):

        # 1. Owner Projects (MUSS rein!)
        owner_projects = Project.objects.filter(owner=self.user)

        # 2. Access list projects
        access_projects = Project.objects.filter(
            access_list__user=self.user
        )

        # 3. Member projects
        member_projects = Project.objects.filter(
            members__user=self.user
        )

        # UNION ALL
        self.projects = (
            owner_projects |
            access_projects |
            member_projects
        ).distinct()

        # Sites
        self.sites = Site.objects.filter(
            project__in=self.projects
        ).distinct()

        # Samples
        self.samples = FieldSoilSample.objects.filter(
            site__project__in=self.projects
        )

        # Lab
        self.lab_results = LabAnalysis.objects.filter(
            field_soil_sample__site__project__in=self.projects
        )