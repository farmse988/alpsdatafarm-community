import pytest
from django.contrib.gis.geos import Point
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from projects.models import Project, ProjectCategory
from geo.models import FarmingSystem, Site
from .models import SoilSampleDepth, SoilSampleType, FieldSoilSample, FieldSoilSampleImage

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
def category(db):
    return ProjectCategory.objects.create(key="soil", label="Soil Monitoring")


@pytest.fixture
def user_project(db, user, category):
    return Project.objects.create(name="User Project", owner=user, category=category)


@pytest.fixture
def other_project(db, other_user, category):
    return Project.objects.create(name="Other Project", owner=other_user, category=category)


@pytest.fixture
def farming_system(db):
    return FarmingSystem.objects.create(name="naturnahe Bewirtschaftung")


@pytest.fixture
def site(db, user_project, farming_system):
    return Site.objects.create(
        name="Test Site", location=Point(13.8, 47.6, srid=4326),
        project=user_project, farming_system=farming_system
    )


@pytest.fixture
def other_site(db, other_project, farming_system):
    return Site.objects.create(
        name="Other Site", location=Point(14.0, 48.0, srid=4326),
        project=other_project, farming_system=farming_system
    )


@pytest.fixture
def depth(db):
    return SoilSampleDepth.objects.create(upper_boundary=0, lower_boundary=30, label="0-30cm")


@pytest.fixture
def soil_type(db):
    return SoilSampleType.objects.create(name="Lehm")


@pytest.fixture
def sample(db, site, depth, soil_type):
    return FieldSoilSample.objects.create(
        site=site, depth=depth, soil_sample_type=soil_type,
        sampling_date="2024-05-01", lab_id=1001
    )


@pytest.fixture
def other_sample(db, other_site, depth, soil_type):
    return FieldSoilSample.objects.create(
        site=other_site, depth=depth, soil_sample_type=soil_type,
        sampling_date="2024-05-01", lab_id=1002
    )


# ---------------------------------------------------------------------------
# FieldSoilSample Tests
# ---------------------------------------------------------------------------

@pytest.mark.django_db
class TestFieldSoilSampleList:

    def test_unauthenticated_returns_401(self, api_client):
        response = api_client.get("/api/v1/sampling/samples/")
        assert response.status_code == 401

    def test_returns_only_own_samples(self, api_client, user, sample, other_sample):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/samples/")

        assert response.status_code == 200
        assert len(response.data) == 1
        assert response.data[0]["id"] == sample.id

    def test_filter_by_project(self, api_client, user, user_project, sample):
        api_client.force_authenticate(user=user)
        response = api_client.get(f"/api/v1/sampling/samples/?project={user_project.id}")

        assert response.status_code == 200
        assert len(response.data) == 1

    def test_filter_by_wrong_project_returns_empty(self, api_client, user, other_project, sample):
        api_client.force_authenticate(user=user)
        response = api_client.get(f"/api/v1/sampling/samples/?project={other_project.id}")

        assert response.status_code == 200
        assert len(response.data) == 0

    def test_response_schema(self, api_client, user, sample, depth, soil_type, site):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/samples/")

        assert response.status_code == 200
        data = response.data[0]
        assert set(data.keys()) == {
            "id", "site", "site_name", "farming_system",
            "depth", "depth_label",
            "soil_sample_type", "soil_sample_type_name",
            "sampling_date", "lab_id", "comment"
        }
        assert data["site_name"] == site.name
        assert data["depth_label"] == depth.label
        assert data["soil_sample_type_name"] == soil_type.name

    def test_empty_list(self, api_client, user):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/samples/")

        assert response.status_code == 200
        assert response.data == []


# ---------------------------------------------------------------------------
# FieldSoilSampleImage Tests
# ---------------------------------------------------------------------------

@pytest.mark.django_db
class TestFieldSoilSampleImageList:

    def test_unauthenticated_returns_401(self, api_client):
        response = api_client.get("/api/v1/sampling/sample-images/")
        assert response.status_code == 401

    def test_returns_only_own_images(self, api_client, user, sample, other_sample):
        image_own = FieldSoilSampleImage.objects.create(
            field_soil_sample=sample, image="own.jpg"
        )
        FieldSoilSampleImage.objects.create(
            field_soil_sample=other_sample, image="other.jpg"
        )

        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/sample-images/")

        assert response.status_code == 200
        assert len(response.data) == 1
        assert response.data[0]["id"] == image_own.id

    def test_response_schema(self, api_client, user, sample):
        FieldSoilSampleImage.objects.create(
            field_soil_sample=sample, image="test.jpg", caption="Test"
        )

        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/sample-images/")

        assert response.status_code == 200
        data = response.data[0]
        assert set(data.keys()) == {"id", "field_soil_sample", "image", "caption"}

    def test_empty_list(self, api_client, user):
        api_client.force_authenticate(user=user)
        response = api_client.get("/api/v1/sampling/sample-images/")

        assert response.status_code == 200
        assert response.data == []