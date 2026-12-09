import pytest
from django.contrib.gis.geos import Point
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from .models import FarmingSystem, Site
from projects.models import Project, ProjectCategory

User = get_user_model()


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
def farming_system(db):
    return FarmingSystem.objects.create(name="naturnahe Bewirtschaftung")


@pytest.fixture
def category(db):
    return ProjectCategory.objects.create(key="soil", label="Soil Monitoring")


@pytest.fixture
def user_project(db, user, category):
    return Project.objects.create(name="User Project", owner=user, category=category)


@pytest.fixture
def other_project(db, other_user, category):
    return Project.objects.create(name="Other Project", owner=other_user, category=category)


@pytest.mark.django_db
class TestSiteWrite:

    def _payload(self, project, farming_system, **overrides):
        data = {
            "name": "New Site",
            "lat": 47.6,
            "lng": 13.8,
            "project": project.id,
            "farming_system_id": farming_system.id,
        }
        data.update(overrides)
        return data

    def test_unauthenticated_create_returns_401(self, api_client, user_project, farming_system):
        r = api_client.post("/api/v1/sites/", self._payload(user_project, farming_system), format="json")
        assert r.status_code == 401

    def test_create_stores_point_with_lng_as_x(self, api_client, user, user_project, farming_system):
        api_client.force_authenticate(user=user)
        r = api_client.post("/api/v1/sites/", self._payload(user_project, farming_system), format="json")

        assert r.status_code == 201
        assert (r.data["lat"], r.data["lng"]) == (47.6, 13.8)

        site = Site.objects.get(pk=r.data["id"])
        assert site.location.srid == 4326
        assert site.location.x == 13.8   # x = Längengrad
        assert site.location.y == 47.6   # y = Breitengrad

    def test_cannot_create_site_in_foreign_project(
        self, api_client, user, other_project, farming_system
    ):
        api_client.force_authenticate(user=user)
        r = api_client.post("/api/v1/sites/", self._payload(other_project, farming_system), format="json")

        assert r.status_code == 400
        assert not Site.objects.filter(project=other_project).exists()

    @pytest.mark.parametrize("lat", ["nan", "inf", 90.5, -91])
    def test_invalid_latitude_rejected(self, api_client, user, user_project, farming_system, lat):
        api_client.force_authenticate(user=user)
        r = api_client.post("/api/v1/sites/", self._payload(user_project, farming_system, lat=lat), format="json")

        assert r.status_code == 400
        assert not Site.objects.exists()

    @pytest.mark.parametrize("lng", ["nan", "inf", 180.5, -181])
    def test_invalid_longitude_rejected(self, api_client, user, user_project, farming_system, lng):
        api_client.force_authenticate(user=user)
        r = api_client.post("/api/v1/sites/", self._payload(user_project, farming_system, lng=lng), format="json")

        assert r.status_code == 400
        assert not Site.objects.exists()

    def test_patch_lat_keeps_lng(self, api_client, user, user_project, farming_system):
        site = Site.objects.create(
            name="S", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.patch(f"/api/v1/sites/{site.id}/", {"lat": 48.0}, format="json")

        assert r.status_code == 200
        site.refresh_from_db()
        assert site.location.y == 48.0
        assert site.location.x == 13.8

    def test_patch_lng_keeps_lat(self, api_client, user, user_project, farming_system):
        site = Site.objects.create(
            name="S", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.patch(f"/api/v1/sites/{site.id}/", {"lng": 14.2}, format="json")

        assert r.status_code == 200
        site.refresh_from_db()
        assert site.location.x == 14.2
        assert site.location.y == 47.6

    def test_cannot_move_site_into_foreign_project(
        self, api_client, user, user_project, other_project, farming_system
    ):
        site = Site.objects.create(
            name="S", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.patch(f"/api/v1/sites/{site.id}/", {"project": other_project.id}, format="json")

        assert r.status_code == 400
        site.refresh_from_db()
        assert site.project_id == user_project.id

    def test_cannot_modify_foreign_site(
        self, api_client, user, other_project, farming_system
    ):
        site = Site.objects.create(
            name="Foreign", location=Point(14.0, 48.0, srid=4326),
            project=other_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)

        assert api_client.patch(f"/api/v1/sites/{site.id}/", {"name": "x"}, format="json").status_code == 404
        assert api_client.delete(f"/api/v1/sites/{site.id}/").status_code == 404
        assert Site.objects.filter(pk=site.id).exists()


@pytest.mark.django_db
class TestSiteBbox:

    def test_bbox_excludes_foreign_sites(
        self, api_client, user, farming_system, user_project, other_project
    ):
        Site.objects.create(
            name="Mine", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        Site.objects.create(
            name="Foreign", location=Point(13.8, 47.6, srid=4326),
            project=other_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.get("/api/v1/sites/?bbox=13.7,47.5,13.9,47.7")

        assert [s["name"] for s in r.data] == ["Mine"]

    def test_bbox_is_not_paginated(self, api_client, user, farming_system, user_project):
        Site.objects.bulk_create([
            Site(name=f"S{i}", location=Point(13.8 + i * 0.0001, 47.6, srid=4326),
                 project=user_project, farming_system=farming_system)
            for i in range(150)
        ])
        api_client.force_authenticate(user=user)
        r = api_client.get("/api/v1/sites/?bbox=13.7,47.5,13.9,47.7")

        assert isinstance(r.data, list)
        assert len(r.data) == 150

    def test_bbox_combined_with_project_filter(
        self, api_client, user, category, farming_system, user_project
    ):
        second = Project.objects.create(name="Second", owner=user, category=category)
        Site.objects.create(
            name="A", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        Site.objects.create(
            name="B", location=Point(13.8, 47.6, srid=4326),
            project=second, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.get(f"/api/v1/sites/?bbox=13.7,47.5,13.9,47.7&project={second.id}")

        assert [s["name"] for s in r.data] == ["B"]

    @pytest.mark.parametrize("bbox", [
        "1,2,3",              # Three valid values
        "nan,0,1,1",          # Invalid: not finite
        "inf,0,1,1",
        "14.0,47.0,13.0,48.0",  # west > east
        "13.0,48.0,14.0,47.0",  # south > north
    ])
    def test_invalid_bbox_variants_return_400(self, api_client, user, bbox):
        api_client.force_authenticate(user=user)
        r = api_client.get(f"/api/v1/sites/?bbox={bbox}")

        assert r.status_code == 400

    def test_bbox_beyond_world_is_clamped(self, api_client, user, farming_system, user_project):
        Site.objects.create(
            name="In", location=Point(13.8, 47.6, srid=4326),
            project=user_project, farming_system=farming_system,
        )
        api_client.force_authenticate(user=user)
        r = api_client.get("/api/v1/sites/?bbox=-400,-100,400,100")

        assert r.status_code == 200
        assert [s["name"] for s in r.data] == ["In"]