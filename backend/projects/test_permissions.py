from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from projects.models import Project, ProjectCategory, ProjectMember

User = get_user_model()


class ProjectWriteProtectionTests(TestCase):

    def setUp(self):
        mk = User.objects.create_user
        self.owner = mk(username="owner", email="owner@example.com", password="p")
        self.viewer = mk(username="viewer", email="viewer@example.com", password="p")
        self.editor = mk(username="editor", email="editor@example.com", password="p")
        self.stranger = mk(username="stranger", email="stranger@example.com", password="p")

        cat = ProjectCategory.objects.create(key="k", label="c")
        self.project = Project.objects.create(name="proj", category=cat, owner=self.owner)
        ProjectMember.objects.create(project=self.project, user=self.viewer, role="viewer")
        ProjectMember.objects.create(project=self.project, user=self.editor, role="editor")
        self.url = f"/api/v1/projects/{self.project.id}/"

    def _client(self, user):
        c = APIClient()
        c.force_authenticate(user=user)
        return c

    def test_viewer_cannot_update_project(self):
        r = self._client(self.viewer).patch(self.url, {"name": "hacked"}, format="json")
        self.assertEqual(r.status_code, 403)
        self.project.refresh_from_db()
        self.assertEqual(self.project.name, "proj")

    def test_viewer_cannot_delete_project(self):
        r = self._client(self.viewer).delete(self.url)
        self.assertEqual(r.status_code, 403)
        self.assertTrue(Project.objects.filter(pk=self.project.pk).exists())

    def test_viewer_cannot_change_license(self):
        r = self._client(self.viewer).patch(
            self.url + "license/", {"data_license": "cc0"}, format="json"
        )
        self.assertEqual(r.status_code, 403)
        self.project.refresh_from_db()
        self.assertEqual(self.project.data_license, "proprietary")

    def test_editor_can_update_but_not_delete(self):
        c = self._client(self.editor)
        self.assertEqual(c.patch(self.url, {"name": "renamed"}, format="json").status_code, 200)
        self.assertEqual(c.delete(self.url).status_code, 403)

    def test_non_member_gets_404(self):
        r = self._client(self.stranger).patch(self.url, {"name": "x"}, format="json")
        self.assertEqual(r.status_code, 404)

    def test_owner_can_delete(self):
        r = self._client(self.owner).delete(self.url)
        self.assertEqual(r.status_code, 204)
        
    def test_project_list_exposes_is_owner(self):
        r = self._client(self.owner).get("/api/v1/projects/")
        self.assertTrue(r.data[0]["is_owner"])
        r = self._client(self.viewer).get("/api/v1/projects/")
        self.assertFalse(r.data[0]["is_owner"])



"""Regression tests for object-level authorisation (security review, Dec 2026).

TEMPLATE: the model fields used in the factory helpers below are inferred from
the documentation and may need to be adapted to your models and existing
fixtures (custom user model, required fields). Reuse the fixtures of the
existing test suite where possible.
"""
import pytest
from django.contrib.gis.geos import Point
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from geo.models import FarmingSystem, Site
from lab.models import LabAnalysis, LabAnalysisType, LabDevice
from projects.models import Project, ProjectAccess, ProjectCategory, ProjectMember
from sampling.models import FieldSoilSample, SoilSampleDepth, SoilSampleType

User = get_user_model()
pytestmark = pytest.mark.django_db


def make_user(n):
    return User.objects.create_user(
        username=f"user{n}",
        email=f"user{n}@example.org",
        password="pw-12345-x",
    )


def client_for(user):
    c = APIClient()
    c.force_authenticate(user)
    return c


@pytest.fixture
def world():
    owner, editor, viewer, stranger = (make_user(i) for i in range(4))
    cat = ProjectCategory.objects.create(key="soil", label="Soil")
    project = Project.objects.create(name="P", category=cat, owner=owner)
    ProjectMember.objects.create(project=project, user=editor, role="editor")
    ProjectMember.objects.create(project=project, user=viewer, role="viewer")
    fs = FarmingSystem.objects.create(name="Forest")
    site = Site.objects.create(
        name="S",
        location=Point(2.0, 1.0, srid=4326),
        project=project,
        farming_system=fs,
    )
    depth = SoilSampleDepth.objects.create(
        upper_boundary=0,
        lower_boundary=10,
        label="0-10 cm",
    )
    stype = SoilSampleType.objects.create(name="Dry soil")
    sample = FieldSoilSample.objects.create(
        site=site, depth=depth, soil_sample_type=stype,
        sampling_date="2020-01-01", lab_id=1,
    )
    device = LabDevice.objects.create(name="D", created_by=owner, is_public=True)
    atype = LabAnalysisType.objects.create(
        name="SOC", method="m", unit="g/kg", lab_device=device,
        created_by=owner, is_public=True,
    )
    analysis = LabAnalysis.objects.create(
        field_soil_sample=sample, analysis_type=atype, final_data=1.0, date="2020-01-01",
    )
    return dict(owner=owner, editor=editor, viewer=viewer, stranger=stranger,
                project=project, site=site, sample=sample, atype=atype,
                device=device, analysis=analysis, depth=depth, stype=stype)


def url(name, pk=None):
    base = {"analyses": "/api/v1/lab/analyses/",
            "samples": "/api/v1/sampling/samples/",
            "types": "/api/v1/lab/types/",
            "devices": "/api/v1/lab/devices/"}[name]
    return base if pk is None else f"{base}{pk}/"


# --- reading ---------------------------------------------------------------

def test_stranger_does_not_see_foreign_analyses(world):
    r = client_for(world["stranger"]).get(url("analyses"))
    assert r.status_code == 200
    payload = r.json()
    results = payload.get("results", payload) if isinstance(payload, dict) else payload
    assert results == []


def test_stranger_gets_404_on_foreign_analysis(world):
    c = client_for(world["stranger"])
    a = world["analysis"].pk
    assert c.get(url("analyses", a)).status_code == 404
    assert c.patch(url("analyses", a), {"final_data": 9}, format="json").status_code == 404
    assert c.delete(url("analyses", a)).status_code == 404


def test_member_can_read_samples_like_in_export(world):
    r = client_for(world["viewer"]).get(url("samples"))
    payload = r.json()
    results = payload.get("results", payload) if isinstance(payload, dict) else payload
    assert len(results) == 1


def test_project_access_record_sees_project_in_project_list(world):
    reader = make_user(12)
    ProjectAccess.objects.create(
        user=reader,
        project=world["project"],
        access_rights="read",
    )

    r = client_for(reader).get("/api/v1/projects/")

    assert r.status_code == 200
    payload = r.json()
    results = payload.get("results", payload) if isinstance(payload, dict) else payload
    assert any(project["id"] == world["project"].pk for project in results)


def test_project_categories_are_read_only(world):
    r = client_for(world["owner"]).post(
        "/api/v1/project-categories/",
        {"key": "new-category", "label": "New category"},
        format="json",
    )
    assert r.status_code == 405


# --- writing ---------------------------------------------------------------

def test_viewer_cannot_change_analysis(world):
    c = client_for(world["viewer"])
    a = world["analysis"].pk
    assert c.patch(url("analyses", a), {"final_data": 9}, format="json").status_code == 403
    assert c.delete(url("analyses", a)).status_code == 403
    world["analysis"].refresh_from_db()
    assert world["analysis"].final_data == 1.0


def test_editor_can_update_analysis(world):
    r = client_for(world["editor"]).patch(
        url("analyses", world["analysis"].pk), {"final_data": 2.5}, format="json")
    assert r.status_code == 200


def test_access_record_with_read_right_cannot_write(world):
    reader = make_user(10)
    ProjectAccess.objects.create(user=reader, project=world["project"], access_rights="read")
    r = client_for(reader).patch(
        url("analyses", world["analysis"].pk), {"final_data": 3}, format="json")
    assert r.status_code == 403


@pytest.mark.parametrize("right", ["write", "admin"])
def test_project_access_write_rights_can_update_project(world, right):
    writer = make_user(11)
    ProjectAccess.objects.create(
        user=writer,
        project=world["project"],
        access_rights=right,
    )
    r = client_for(writer).patch(
        f"/api/v1/projects/{world['project'].pk}/",
        {"name": "shared rename"},
        format="json",
    )
    assert r.status_code == 200


# --- foreign keys on create ------------------------------------------------

def test_cannot_create_sample_for_foreign_site(world):
    r = client_for(world["stranger"]).post(url("samples"), {
        "site": world["site"].pk, "depth": world["depth"].pk,
        "soil_sample_type": world["stype"].pk,
        "sampling_date": "2020-01-01", "lab_id": 5}, format="json")
    assert r.status_code in (403, 404)
    assert FieldSoilSample.objects.count() == 1


def test_cannot_create_analysis_for_foreign_sample(world):
    r = client_for(world["stranger"]).post(url("analyses"), {
        "field_soil_sample": world["sample"].pk,
        "analysis_type": world["atype"].pk,
        "final_data": 1, "date": "2020-01-01"}, format="json")
    assert r.status_code in (403, 404)
    assert LabAnalysis.objects.count() == 1


# --- public laboratory definitions -----------------------------------------

def test_public_analysis_type_is_readable_but_not_changeable(world):
    c = client_for(world["stranger"])
    t = world["atype"].pk
    assert c.get(url("types", t)).status_code == 200
    assert c.patch(url("types", t), {"name": "x"}, format="json").status_code == 403
    assert c.delete(url("types", t)).status_code == 403


def test_public_device_is_readable_but_not_changeable(world):
    c = client_for(world["stranger"])
    d = world["device"].pk
    assert c.get(url("devices", d)).status_code == 200
    assert c.patch(url("devices", d), {"name": "x"}, format="json").status_code == 403
    assert c.delete(url("devices", d)).status_code == 403


def test_creator_cannot_hand_over_ownership(world):
    r = client_for(world["owner"]).patch(
        url("types", world["atype"].pk),
        {"created_by": world["stranger"].pk}, format="json")
    world["atype"].refresh_from_db()
    assert world["atype"].created_by_id == world["owner"].pk