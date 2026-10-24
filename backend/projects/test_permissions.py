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