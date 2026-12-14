from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from projects.models import Project, ProjectCategory, ProjectMember
from core.feature_flags import feature_enabled

User = get_user_model()


class ProjectTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.owner = User.objects.create_user(
            username="owner",
            email="owner@test.com",
            password="test1234",
        )

        self.other = User.objects.create_user(
            username="other",
            email="other@test.com",
            password="test1234",
        )

        # auth
        self.client.force_authenticate(user=self.owner)

        # Category fixture; keep this field name aligned with the project model.
        self.category = ProjectCategory.objects.create(
            key="soil",
            label="Soil Monitoring"
        )

    # =========================
    # CREATE PROJECT
    # =========================
    def test_create_project(self):
        response = self.client.post("/api/v1/projects/", {
            "name": "Test Project",
            "category": self.category.id
        }, format="json")

        self.assertEqual(response.status_code, 201)

        project = Project.objects.get()

        self.assertEqual(project.owner, self.owner)

        # owner muss automatisch member sein
        self.assertTrue(
            ProjectMember.objects.filter(
                project=project,
                user=self.owner
            ).exists()
        )

    # =========================
    # SHARE PROJECT
    # =========================
    def test_share_project(self):
        project = Project.objects.create(
            name="Share Project",
            owner=self.owner,
            category=self.category
        )

        response = self.client.post(
            f"/api/v1/projects/{project.id}/share/",
            {"email": self.other.email},
            format="json"
        )

        self.assertIn(response.status_code, [200, 201])

        self.assertTrue(
            ProjectMember.objects.filter(
                project=project,
                user=self.other
            ).exists()
        )

    # =========================
    # SHARE FORBIDDEN (not owner)
    # =========================
    def test_share_forbidden(self):
        project = Project.objects.create(
            name="Forbidden Project",
            owner=self.other,
            category=self.category
        )

        # force login bleibt owner
        self.client.force_authenticate(user=self.owner)

        response = self.client.post(
            f"/api/v1/projects/{project.id}/share/",
            {"email": self.other.email},
            format="json"
        )
        
        self.assertEqual(response.status_code, 404)

    # =========================
    # MEMBERS LIST
    # =========================
    def test_members_list(self):
        project = Project.objects.create(
            name="Members Project",
            owner=self.owner,
            category=self.category
        )

        ProjectMember.objects.create(
            project=project,
            user=self.owner,
            role="editor"
        )

        response = self.client.get(
            f"/api/v1/projects/{project.id}/members/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(len(response.data) >= 1)

    # =========================
    # REMOVE MEMBER
    # =========================
    def test_remove_member(self):
        project = Project.objects.create(
            name="Remove Project",
            owner=self.owner,
            category=self.category
        )

        member = ProjectMember.objects.create(
            project=project,
            user=self.other,
            role="viewer"
        )

        response = self.client.delete(
            f"/api/v1/projects/{project.id}/members/{member.id}/"
        )

        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            ProjectMember.objects.filter(id=member.id).exists()
        )

    # =========================
    # LICENSE UPDATE
    # =========================
    def test_license_update(self):
        project = Project.objects.create(
            name="License Project",
            owner=self.owner,
            category=self.category
        )

        response = self.client.patch(
            f"/api/v1/projects/{project.id}/license/",
            {
                "visibility": "public",
                "data_license": "cc0"
            },
            format="json"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["visibility"], "public")

    def test_license_rejects_unknown_visibility(self):
        project = Project.objects.create(
            name="License Validation",
            owner=self.owner,
            category=self.category,
        )

        response = self.client.patch(
            f"/api/v1/projects/{project.id}/license/",
            {"visibility": "not-a-choice"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_license_rejects_unknown_data_license(self):
        project = Project.objects.create(
            name="License Validation",
            owner=self.owner,
            category=self.category,
        )

        response = self.client.patch(
            f"/api/v1/projects/{project.id}/license/",
            {"data_license": "not-a-choice"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)

    def test_license_ignores_unknown_keys(self):
        project = Project.objects.create(
            name="License Key Validation",
            owner=self.owner,
            category=self.category,
        )

        response = self.client.patch(
            f"/api/v1/projects/{project.id}/license/",
            {
                "visibility": "internal",
                "name": "Changed elsewhere",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        project.refresh_from_db()
        self.assertEqual(project.visibility, "internal")
        self.assertEqual(project.name, "License Key Validation")

    def test_members_hide_email_from_read_only_member(self):
        project = Project.objects.create(
            name="Members Email Project",
            owner=self.owner,
            category=self.category,
        )
        ProjectMember.objects.create(
            project=project,
            user=self.other,
            role="viewer",
        )
        ProjectMember.objects.create(
            project=project,
            user=self.owner,
            role="editor",
        )

        self.client.force_authenticate(user=self.other)
        response = self.client.get(
            f"/api/v1/projects/{project.id}/members/"
        )

        self.assertEqual(response.status_code, 200)
        payload = response.data
        owner_entry = next(
            entry for entry in payload
            if entry["user"]["id"] == self.owner.id
        )
        self.assertNotIn("email", owner_entry["user"])
        self.assertEqual(owner_entry["user"]["username"], self.owner.username)

    def test_members_show_email_to_editor(self):
        project = Project.objects.create(
            name="Members Editor Project",
            owner=self.owner,
            category=self.category,
        )
        ProjectMember.objects.create(
            project=project,
            user=self.other,
            role="editor",
        )
        ProjectMember.objects.create(
            project=project,
            user=self.owner,
            role="editor",
        )

        self.client.force_authenticate(user=self.other)
        response = self.client.get(
            f"/api/v1/projects/{project.id}/members/"
        )

        self.assertEqual(response.status_code, 200)
        payload = response.data
        owner_entry = next(
            entry for entry in payload
            if entry["user"]["id"] == self.owner.id
        )
        self.assertEqual(owner_entry["user"]["email"], self.owner.email)

    def test_project_serializer_cannot_set_owner(self):
        project = Project.objects.create(
            name="Owner Validation",
            owner=self.owner,
            category=self.category,
        )

        response = self.client.patch(
            f"/api/v1/projects/{project.id}/",
            {"owner": self.other.id},
            format="json",
        )

        self.assertIn(response.status_code, (200, 400))
        project.refresh_from_db()
        self.assertEqual(project.owner, self.owner)