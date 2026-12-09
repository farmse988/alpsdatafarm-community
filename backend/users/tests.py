from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

User = get_user_model()


class UserTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="test1234",
        )

    # =========================
    # USER EXISTS TEST
    # =========================
    def test_user_exists_true(self):
        """
        Existing user should return exists=True
        """
        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            "/api/v1/users/exists/",
            {"email": "test@example.com"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["exists"])

    def test_user_exists_false(self):
        """
        Non-existing email should return exists=False
        """
        self.client.force_authenticate(user=self.user)

        response = self.client.get(
            "/api/v1/users/exists/",
            {"email": "notfound@example.com"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["exists"])

    # =========================
    # SHARE LOGIC (PROJECT)
    # =========================
    def test_project_share_requires_auth(self):
        """
        Sharing endpoint should require authentication
        """
        response = self.client.post(
            "/api/v1/projects/1/share/",
            {"email": "test@example.com"},
        )

        # An unauthenticated request should return 401 or 403.
        self.assertIn(response.status_code, [401, 403])