import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from projects.models import Project, ProjectCategory
from geo.models import FarmingSystem, Site
from sampling.models import SoilSampleDepth, SoilSampleType, FieldSoilSample
from .models import LabDevice, LabAnalysisType, LabAnalysis

User = get_user_model()


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(
        username="testuser", password="testpass", email="testuser@example.com"
    )


@pytest.fixture
def other_user(db):
    return User.objects.create_user(
        username="otheruser", password="testpass", email="otheruser@example.com"
    )


@pytest.fixture
def lab_device(db, user):
    return LabDevice.objects.create(
        name="Gerät A", location="Labor 1", created_by=user, is_public=False
    )


@pytest.fixture
def public_lab_device(db, other_user):
    return LabDevice.objects.create(
        name="Öffentliches Gerät", location="Labor 2", created_by=other_user, is_public=True
    )


@pytest.fixture
def private_other_device(db, other_user):
    return LabDevice.objects.create(
        name="Privates Gerät", location="Labor 3", created_by=other_user, is_public=False
    )


@pytest.fixture
def lab_analysis_type(db, user, lab_device):
    return LabAnalysisType.objects.create(
        name="pH-Wert", method="Elektrometrie", unit="pH",
        lab_device=lab_device, created_by=user, is_public=False
    )


@pytest.fixture
def public_analysis_type(db, other_user, public_lab_device):
    return LabAnalysisType.objects.create(
        name="Stickstoff", method="Kjeldahl", unit="%",
        lab_device=public_lab_device, created_by=other_user, is_public=True
    )


@pytest.fixture
def private_other_analysis_type(db, other_user, private_other_device):
    return LabAnalysisType.objects.create(
        name="Privat", method="X", unit="Y",
        lab_device=private_other_device, created_by=other_user, is_public=False
    )


# FieldSoilSample used by LabAnalysis.
@pytest.fixture
def category(db):
    return ProjectCategory.objects.create(key="soil", label="Soil Monitoring")


@pytest.fixture
def user_project(db, user, category):
    return Project.objects.create(name="User Project", owner=user, category=category)


@pytest.fixture
def farming_system(db):
    return FarmingSystem.objects.create(name="naturnahe Bewirtschaftung")


@pytest.fixture
def site(db, user_project, farming_system):
    return Site.objects.create(
        name="Test Site", lat=47.6, lng=13.8,
        project=user_project, farming_system=farming_system
    )


@pytest.fixture
def depth(db):
    return SoilSampleDepth.objects.create(upper_boundary=0, lower_boundary=30, label="0-30cm")


@pytest.fixture
def soil_type(db):
    return SoilSampleType.objects.create(name="Lehm")


@pytest.fixture
def field_soil_sample(db, site, depth, soil_type):
    return FieldSoilSample.objects.create(
        site=site, depth=depth, soil_sample_type=soil_type,
        sampling_date="2024-05-01", lab_id=1001
    )


@pytest.fixture
def lab_analysis(db, field_soil_sample, lab_analysis_type):
    return LabAnalysis.objects.create(
        field_soil_sample=field_soil_sample,
        analysis_type=lab_analysis_type,
        raw_data=6.5,
        final_data=6.5,
        lab_id=42,
        date="2024-05-10"
    )


# ---------------------------------------------------------------------------
# LabDevice Tests
# ---------------------------------------------------------------------------

@pytest.mark.django_db
class TestLabDeviceList:

    def test_unauthenticated_returns_401(self, api_client):
        response = api_client.get("/api/v1/lab/devices/")
        assert response.status_code == 401

    def test_returns_own_devices(self, api_client, user, lab_device):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/lab/devices/")

        assert response.status_code == 200
        ids = [d["id"] for d in response.data]
        assert lab_device.id in ids

    def test_returns_public_devices(self, api_client, user, public_lab_device):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/lab/devices/")

        assert response.status_code == 200
        ids = [d["id"] for d in response.data]
        assert public_lab_device.id in ids

    def test_excludes_private_other_devices(self, api_client, user, private_other_device):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/lab/devices/")

        assert response.status_code == 200
        ids = [d["id"] for d in response.data]
        assert private_other_device.id not in ids

    def test_create_sets_created_by(self, api_client, user):
        api_client.force_authenticate(user=user)
        response = api_client.post("/api/v1/lab/devices/", {
            "name": "Neues Gerät", "location": "Labor 4", "is_public": False
        }, format="json")

        assert response.status_code == 201
        assert LabDevice.objects.get(name="Neues Gerät").created_by == user

    def test_response_schema(self, api_client, user, lab_device):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/lab/devices/")

        assert response.status_code == 200
        assert set(response.data[0].keys()) == {"id", "name", "location", "is_public"}


# ---------------------------------------------------------------------------
# LabAnalysisType Tests
# ---------------------------------------------------------------------------

@pytest.mark.django_db
class TestLabAnalysisTypeList:

    def test_unauthenticated_returns_401(self, api_client):
        response = api_client.get("/api/v1/lab/analyses/")
        assert response.status_code == 401

    def test_returns_own_types(self, api_client, user, lab_analysis_type):
        api_client.force_authenticate(user=user)
        response = api_client