from django.test import TestCase


class AnalyticsQueryServiceTests(TestCase):

	def setUp(self):
		from django.contrib.gis.geos import Point
		from django.contrib.auth import get_user_model
		from projects.models import ProjectCategory, Project, ProjectAccess, ProjectMember
		from geo.models import Site, FarmingSystem
		from sampling.models import FieldSoilSample, SoilSampleType
		from lab.models import LabDevice, LabAnalysisType, LabAnalysis

		User = get_user_model()
		self.user = User.objects.create_user(username="auser", email="a@example.com", password="p")
		self.other = other = User.objects.create_user(username="other", email="o@example.com", password="p")

		cat = ProjectCategory.objects.create(key="k1", label="c1")

		# owner project
		self.owner_project = Project.objects.create(name="owner_proj", category=cat, owner=self.user)

		# access project (owned by other)
		self.access_project = Project.objects.create(name="access_proj", category=cat, owner=other)
		ProjectAccess.objects.create(user=self.user, project=self.access_project, access_rights="read")

		# member project (owned by other)
		self.member_project = Project.objects.create(name="member_proj", category=cat, owner=other)
		ProjectMember.objects.create(project=self.member_project, user=self.user, role="viewer")

		# common objects for sites/samples
		fs = FarmingSystem.objects.create(name="fs")

		self.site_owner = Site.objects.create(name="s_owner", project=self.owner_project, location=Point(0.2, 0.1, srid=4326), farming_system=fs)
		self.site_access = Site.objects.create(name="s_access", project=self.access_project, location=Point(1.2, 1.1, srid=4326), farming_system=fs)
		self.site_member = Site.objects.create(name="s_member", project=self.member_project, location=Point(2.2, 2.1, srid=4326), farming_system=fs)

		st = SoilSampleType.objects.create(name="stype")

		self.sample_owner = FieldSoilSample.objects.create(site=self.site_owner, soil_sample_type=st, sampling_date="2024-01-01", lab_id=1)
		self.sample_access = FieldSoilSample.objects.create(site=self.site_access, soil_sample_type=st, sampling_date="2024-01-02", lab_id=2)
		self.sample_member = FieldSoilSample.objects.create(site=self.site_member, soil_sample_type=st, sampling_date="2024-01-03", lab_id=3)

		device = LabDevice.objects.create(name="dev", location="loc", created_by=other)
		atype = LabAnalysisType.objects.create(lab_device=device, created_by=other, name="T", method="m", unit="u")

		LabAnalysis.objects.create(field_soil_sample=self.sample_owner, analysis_type=atype, raw_data=1.0, final_data=1.1, date="2024-01-05")
		LabAnalysis.objects.create(field_soil_sample=self.sample_access, analysis_type=atype, raw_data=2.0, final_data=2.1, date="2024-01-06")
		LabAnalysis.objects.create(field_soil_sample=self.sample_member, analysis_type=atype, raw_data=3.0, final_data=3.1, date="2024-01-07")

		# Projekt OHNE jeden Zugriff für self.user
		self.foreign_project = Project.objects.create(name="foreign_proj", category=cat, owner=other)
		self.site_foreign = Site.objects.create(name="s_foreign", project=self.foreign_project, location=Point(9.2, 9.1, srid=4326), farming_system=fs)
		self.sample_foreign = FieldSoilSample.objects.create(site=self.site_foreign, soil_sample_type=st, sampling_date="2024-01-04", lab_id=4)
		self.lab_foreign = LabAnalysis.objects.create(field_soil_sample=self.sample_foreign, analysis_type=atype, raw_data=9.0, final_data=9.1, date="2024-01-08")


	def test_scope_includes_owner_and_access_and_member_projects(self):
		from analytics_core.services import AnalyticsQueryService

		svc = AnalyticsQueryService(self.user)

		proj_names = set(svc.projects.values_list("name", flat=True))

		self.assertIn(self.owner_project.name, proj_names)
		self.assertIn(self.access_project.name, proj_names)
		self.assertIn(self.member_project.name, proj_names)

		site_names = set(svc.sites.values_list("name", flat=True))
		self.assertIn(self.site_owner.name, site_names)
		self.assertIn(self.site_access.name, site_names)
		self.assertIn(self.site_member.name, site_names)

		sample_ids = set(svc.samples.values_list("id", flat=True))
		self.assertIn(self.sample_owner.id, sample_ids)
		self.assertIn(self.sample_access.id, sample_ids)
		self.assertIn(self.sample_member.id, sample_ids)

		lab_ids = set(svc.lab_results.values_list("id", flat=True))
		self.assertTrue(len(lab_ids) >= 3)


	def test_scope_excludes_foreign_project(self):
		from analytics_core.services import AnalyticsQueryService
		svc = AnalyticsQueryService(self.user)

		self.assertNotIn(self.foreign_project.name, set(svc.projects.values_list("name", flat=True)))
		self.assertNotIn(self.site_foreign.id, set(svc.sites.values_list("id", flat=True)))
		self.assertNotIn(self.sample_foreign.id, set(svc.samples.values_list("id", flat=True)))
		self.assertNotIn(self.lab_foreign.id, set(svc.lab_results.values_list("id", flat=True)))

	def test_export_endpoint_hides_foreign_project(self):
		from rest_framework.test import APIClient
		client = APIClient()
		client.force_authenticate(user=self.user)

		r = client.get("/api/v1/analytics/export/")
		self.assertEqual(r.status_code, 200)
		self.assertIn(b"owner_proj", r.content)
		self.assertNotIn(b"foreign_proj", r.content)
		self.assertNotIn(b"s_foreign", r.content)

	def test_export_requires_authentication(self):
		from rest_framework.test import APIClient
		r = APIClient().get("/api/v1/analytics/export/")
		self.assertEqual(r.status_code, 401)
