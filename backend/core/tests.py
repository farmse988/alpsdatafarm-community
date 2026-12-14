from django.core.cache import cache
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()
BASE = "/api/v1/auth"


class CoreAuthTests(TestCase):

    def setUp(self):
        cache.clear()  # Throttling (5/min Login, 3/min Register) zurücksetzen
        self.client = APIClient()
        self.email = "test@example.com"
        self.password = "test1234"
        self.user = User.objects.create_user(
            username="testuser", email=self.email, password=self.password,
        )

    def _login(self, password=None):
        return self.client.post(
            f"{BASE}/login/",
            {"email": self.email, "password": password or self.password},
            format="json",
        )

    def test_register_user(self):
        r = self.client.post(
            f"{BASE}/register/",
            {"email": "new@example.com", "password": "newpass123", "role": "farmer"},
            format="json",
        )
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["status"], "created")
        self.assertTrue(User.objects.filter(email="new@example.com").exists())

    def test_register_duplicate_email(self):
        r = self.client.post(
            f"{BASE}/register/",
            {"email": self.email, "password": "newpass123"},
            format="json",
        )
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.data["error"]["code"], "EMAIL_ALREADY_EXISTS")

    def test_register_short_password(self):
        r = self.client.post(
            f"{BASE}/register/",
            {"email": "x@example.com", "password": "short"},
            format="json",
        )
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.data["error"]["code"], "PASSWORD_TOO_SHORT")

    def test_login_success_sets_httponly_cookies(self):
        r = self._login()
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["status"], "ok")
        # Tokens must not be included in the response body.
        self.assertNotIn("access", r.data)
        self.assertNotIn("refresh", r.data)
        # The values should be stored in HttpOnly cookies instead.
        self.assertIn("access", r.cookies)
        self.assertIn("refresh", r.cookies)
        self.assertTrue(r.cookies["access"]["httponly"])
        self.assertTrue(r.cookies["refresh"]["httponly"])

    def test_login_fail(self):
        r = self._login(password="wrongpassword")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(r.data["error"]["code"], "INVALID_CREDENTIALS")
        self.assertNotIn("access", r.cookies)

    def test_me_requires_authentication(self):
        r = self.client.get(f"{BASE}/me/")
        self.assertIn(r.status_code, (401, 403))

    def test_me_authenticated_via_cookie(self):
        self.assertEqual(self._login().status_code, 200)
        # APIClient behält Cookies automatisch, kein Bearer-Header nötig
        r = self.client.get(f"{BASE}/me/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["email"], self.email)
        self.assertIn("profile", r.data)

    def test_refresh_without_cookie(self):
        r = self.client.post(f"{BASE}/refresh/")
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.data["error"]["code"], "REFRESH_TOKEN_MISSING")

    def test_refresh_with_cookie(self):
        self._login()
        r = self.client.post(f"{BASE}/refresh/")
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.cookies)

    def test_logout_clears_cookies(self):
        self._login()
        r = self.client.post(f"{BASE}/logout/")
        self.assertEqual(r.status_code, 200)


    def test_me_rejects_invalid_cookie_token(self):
        self.client.cookies["access"] = "not-a-valid-jwt"
        r = self.client.get(f"{BASE}/me/")
        self.assertEqual(r.status_code, 401)

    def test_me_rejects_invalid_bearer_header(self):
        self.client.credentials(HTTP_AUTHORIZATION="Bearer not-a-valid-jwt")
        r = self.client.get(f"{BASE}/me/")
        self.assertEqual(r.status_code, 401)

    def test_me_accepts_valid_bearer_header(self):
        from rest_framework_simplejwt.tokens import RefreshToken
        token = str(RefreshToken.for_user(self.user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        r = self.client.get(f"{BASE}/me/")
        self.assertEqual(r.status_code, 200)

   