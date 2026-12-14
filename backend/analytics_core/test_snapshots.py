import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model

from projects.models import Project, ProjectAccess, ProjectCategory, ProjectMember
from analytics_core.models import Snapshot
from analytics_core.snapshot_service import create_snapshot, verify_snapshot

User = get_user_model()


@pytest.fixture
def api():
    return APIClient()


@pytest.fixture
def user(db):
    return User.objects.create_user(
        username="snapuser",
        email="snap@example.com",
        password="testpass123",
    )


@pytest.fixture
def other_user(db):
    return User.objects.create_user(
        username="other",
        email="other@example.com",
        password="testpass123",
    )


@pytest.fixture
def category(db):
    return ProjectCategory.objects.create(key="soil", label="Soil")


@pytest.fixture
def project(db, user, category):
    return Project.objects.create(
        name="Snapshot eval",
        category=category,
        owner=user,
        visibility="private",
        data_license="cc_by",
    )


@pytest.mark.django_db
def test_snapshot_create_and_verify_match(api, user, project):
    api.force_authenticate(user=user)

    r = api.post("/api/v1/analytics/snapshots/", {"project": project.id}, format="json")
    assert r.status_code == 201
    body = r.json()
    assert "sha256" in body
    assert body["project"] == project.id
    assert len(body["sha256"]) == 64

    snap_id = body["id"]
    r2 = api.post(f"/api/v1/analytics/snapshots/{snap_id}/verify/")
    assert r2.status_code == 200
    v = r2.json()
    assert v["match"] is True
    assert v["snapshot_sha256"] == v["live_sha256"]
    assert v["n_rows_snapshot"] == v["n_rows_live"]


@pytest.mark.django_db
def test_snapshot_foreign_project_404(api, user, other_user, category):
    foreign = Project.objects.create(
        name="Foreign",
        category=category,
        owner=other_user,
        visibility="private",
        data_license="cc_by",
    )
    api.force_authenticate(user=user)
    r = api.post("/api/v1/analytics/snapshots/", {"project": foreign.id}, format="json")
    assert r.status_code == 404


@pytest.mark.django_db
def test_two_snapshots_same_data_same_hash(api, user, project):
    api.force_authenticate(user=user)
    a = api.post("/api/v1/analytics/snapshots/", {"project": project.id}, format="json").json()
    b = api.post("/api/v1/analytics/snapshots/", {"project": project.id}, format="json").json()
    assert a["sha256"] == b["sha256"]
    assert a["n_rows"] == b["n_rows"]


@pytest.mark.django_db
def test_verify_unknown_snapshot_404(api, user):
    api.force_authenticate(user=user)
    r = api.post("/api/v1/analytics/snapshots/00000000-0000-0000-0000-000000000001/verify/")
    assert r.status_code == 404


@pytest.mark.django_db
def test_read_only_member_cannot_create_snapshot(api, user, other_user, category):
    project = Project.objects.create(
        name="Shared project",
        category=category,
        owner=other_user,
    )
    ProjectMember.objects.create(project=project, user=user, role="viewer")
    api.force_authenticate(user=user)

    r = api.post(
        "/api/v1/analytics/snapshots/",
        {"project": project.id},
        format="json",
    )
    assert r.status_code == 403


@pytest.mark.django_db
def test_project_access_write_can_create_snapshot(api, user, other_user, category):
    project = Project.objects.create(
        name="Write shared project",
        category=category,
        owner=other_user,
    )
    ProjectAccess.objects.create(
        user=user,
        project=project,
        access_rights="write",
    )
    api.force_authenticate(user=user)

    r = api.post(
        "/api/v1/analytics/snapshots/",
        {"project": project.id},
        format="json",
    )
    assert r.status_code == 201