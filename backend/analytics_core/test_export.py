from django.contrib.auth import get_user_model
from django.contrib.gis.geos import Point
from django.test import TestCase
from rest_framework.test import APIClient

from geo.models import FarmingSystem, Site
from lab.models import LabAnalysis, LabAnalysisType, LabDevice
from projects.models import Project, ProjectAccess, ProjectCategory, ProjectMember
from sampling.models import FieldSoilSample, SoilSampleType

User = get_user_model()
EXPORT = "/api/v1/analytics/export/"


class ExportScopeTests(TestCase):

    def setUp(self):
        mk = User.objects.create_user
        self.user = mk(username="u", email="u@example.com", password="p")
        self.other = mk(username="o", email="o@example.com", password="p")

        self.cat = ProjectCategory.objects.create(key="k", label="c")
        self.fs = FarmingSystem.objects.create(name="fs")
        self.st = SoilSampleType.objects.create(name="st")
        device = LabDevice.objects.create(name="d", location="l", created_by=self.other)
        self.atype = LabAnalysisType.objects.create(
            lab_device=device, created_by=self.other, name="SOC", method="m", unit="g/kg"
        )

        self.own = self._make("own", self.user)
        self.access = self._make("access", self.other)
        self.member = self._make("member", self.other)
        self.foreign = self._make("foreign", self.other)
        ProjectAccess.objects.create(
            user=self.user, project=self.access, access_rights="read"
        )
        ProjectMember.objects.create(
            project=self.member, user=self.user, role="viewer"
        )

    def _make(self, name, owner):
        p = Project.objects.create(name=name, category=self.cat, owner=owner)
        s = Site.objects.create(
            name=f"site_{name}",
            project=p,
            location=Point(2.0, 1.0, srid=4326),
            farming_system=self.fs,
        )
        smp = FieldSoilSample.objects.create(
            site=s,
            soil_sample_type=self.st,
            sampling_date="2024-01-01",
            lab_id=1,
        )
        LabAnalysis.objects.create(
            field_soil_sample=smp,
            analysis_type=self.atype,
            raw_data=1.0,
            final_data=1.1,
            date="2024-01-02",
        )
        return p

    def _get(self, params=""):
        c = APIClient()
        c.force_authenticate(user=self.user)
        return c.get(EXPORT + params)

    def test_export_includes_owned_access_and_member_projects(self):
        r = self._get()
        self.assertEqual(r.status_code, 200)
        self.assertEqual(
            {row["project"] for row in r.data["data"]},
            {"own", "access", "member"},
        )

    def test_export_excludes_foreign_project(self):
        names = {row["project"] for row in self._get().data["data"]}
        self.assertNotIn("foreign", names)

    def test_project_filter_returns_only_that_project(self):
        r = self._get(f"?project={self.member.id}")
        self.assertEqual(r.status_code, 200)
        self.assertEqual({row["project"] for row in r.data["data"]}, {"member"})

    def test_project_filter_foreign_project_is_404(self):
        self.assertEqual(self._get(f"?project={self.foreign.id}").status_code, 404)

    def test_project_filter_unknown_project_is_404(self):
        self.assertEqual(self._get("?project=999999").status_code, 404)

    def test_project_filter_invalid_id_is_400(self):
        self.assertEqual(self._get("?project=abc").status_code, 400)

    def test_export_requires_authentication(self):
        self.assertEqual(APIClient().get(EXPORT).status_code, 401)

    def test_export_is_deterministic(self):
        r1, r2 = self._get(), self._get()
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(r1.data, r2.data)
        self.assertGreater(r1.data["count"], 0)

    def test_csv_export(self):
        r = self._get("?format=csv")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r["Content-Type"], "text/csv")

    def test_xlsx_export(self):
        self.assertEqual(self._get("?format=xlsx").status_code, 200)

    def test_invalid_format_is_400(self):
        self.assertEqual(self._get("?format=xml").status_code, 400)

    def test_csv_neutralizes_formula_site_name_json_unchanged(self):
        site = Site.objects.get(project=self.own)
        site.name = "=1+1"
        site.save(update_fields=["name"])

        r_json = self._get(f"?project={self.own.id}&format=json")
        self.assertEqual(r_json.status_code, 200)
        names = [row["site"] for row in r_json.data["data"]]
        self.assertIn("=1+1", names)
        self.assertFalse(
            any(isinstance(n, str) and n.startswith("'=") for n in names)
        )

        r_csv = self._get(f"?project={self.own.id}&format=csv")
        self.assertEqual(r_csv.status_code, 200)
        self.assertIn("'=1+1", r_csv.content.decode("utf-8"))