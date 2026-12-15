from django.conf import settings
from rest_framework import exceptions
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError


def _allowed_origins():
    origins = list(getattr(settings, "CORS_ALLOWED_ORIGINS", []) or [])
    extra = getattr(settings, "FRONTEND_URL", None)
    if extra and extra not in origins:
        origins.append(extra)
    return origins


class CookieJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        header = self.get_header(request)
        if header is not None:
            return super().authenticate(request)

        raw_token = request.COOKIES.get("access")
        if raw_token is None:
            return None

        origin = request.headers.get("Origin") or request.headers.get("Referer") or ""
        allowed = _allowed_origins()

        # Browser: Origin/Referer gesetzt und muss passen
        # pytest / R / curl: kein Origin → Cookie trotzdem erlauben
        if origin and allowed:
            origin_ok = any(
                origin == a or origin.startswith(a.rstrip("/") + "/")
                for a in allowed
            )
            if not origin_ok:
                raise exceptions.AuthenticationFailed("Origin not allowed.")

        try:
            validated_token = self.get_validated_token(raw_token)
            return self.get_user(validated_token), validated_token
        except (InvalidToken, TokenError):
            return None