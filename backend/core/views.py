from django.conf import settings
from django.contrib.auth import get_user_model, authenticate
from django.db import IntegrityError, transaction

from rest_framework.decorators import (
    api_view,
    permission_classes,
    throttle_classes,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.status import (
    HTTP_200_OK,
    HTTP_201_CREATED,
    HTTP_400_BAD_REQUEST,
    HTTP_401_UNAUTHORIZED,
)
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import UserProfile


User = get_user_model()


# ---------------------------------------------------------------------------
# Throttling
# ---------------------------------------------------------------------------

class LoginThrottle(AnonRateThrottle):
    scope = "login"
    rate = "5/min"


class RegisterThrottle(AnonRateThrottle):
    scope = "register"
    rate = "3/min"


# ---------------------------------------------------------------------------
# Cookie helpers
# ---------------------------------------------------------------------------

ACCESS_COOKIE_MAX_AGE = 60 * 60          # 1 hour
REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 7  # 7 days


def _cookie_secure() -> bool:
    """True in production (HTTPS), False in local DEBUG."""
    return not getattr(settings, "DEBUG", True)


def set_auth_cookies(response, refresh: RefreshToken):
    """
    Store JWT tokens exclusively in HttpOnly cookies.
    Tokens are intentionally NOT returned in the JSON body.
    """
    secure = _cookie_secure()

    response.set_cookie(
        key="access",
        value=str(refresh.access_token),
        max_age=ACCESS_COOKIE_MAX_AGE,
        httponly=True,
        samesite="Lax",
        secure=secure,
        path="/",
    )
    response.set_cookie(
        key="refresh",
        value=str(refresh),
        max_age=REFRESH_COOKIE_MAX_AGE,
        httponly=True,
        samesite="Lax",
        secure=secure,
        path="/",
    )
    return response


def clear_auth_cookies(response):
    """Remove authentication cookies."""
    response.delete_cookie("access", path="/", samesite="Lax")
    response.delete_cookie("refresh", path="/", samesite="Lax")
    return response


def error_response(code: str, message: str, status=HTTP_400_BAD_REQUEST):
    """Uniform error envelope for clients and agents."""
    return Response(
        {"error": {"code": code, "message": message}},
        status=status,
    )


# ---------------------------------------------------------------------------
# Register
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([RegisterThrottle])
def register(request):
    """
    Create a new community user.

    Required: email, password
    Optional: role, institution, country, address
    """
    if not getattr(settings, "ALLOW_REGISTRATION", False):
        return error_response(
            "REGISTRATION_DISABLED",
            "Registration is disabled.",
            status=403,
        )

    email = request.data.get("email", "").lower().strip()
    password = request.data.get("password", "")

    if not email:
        return error_response("EMAIL_REQUIRED", "Email address is required.")
    if not password:
        return error_response("PASSWORD_REQUIRED", "Password is required.")
    if len(password) < 8:
        return error_response(
            "PASSWORD_TOO_SHORT",
            "Password must contain at least 8 characters.",
        )
    if User.objects.filter(email__iexact=email).exists():
        return error_response(
            "EMAIL_ALREADY_EXISTS",
            "An account with this email already exists.",
        )

    # Role: only allowed values (adjust to UserProfile choices)
    allowed_roles = {c[0] for c in UserProfile.ROLE_CHOICES}
    role = (request.data.get("role") or "farmer").strip().lower()
    if role not in allowed_roles:
        return error_response(
            "INVALID_ROLE",
            "role must be one of: " + ", ".join(sorted(allowed_roles)),
        )

    try:
        with transaction.atomic():
            username = email.split("@", 1)[0]
            if User.objects.filter(username=username).exists():
                username = email.replace("@", "_").replace(".", "_")

            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                is_active=True,
            )

            profile, _ = UserProfile.objects.get_or_create(user=user)
            profile.role = role
            profile.institution = request.data.get("institution", "")
            profile.country = request.data.get("country", "")
            profile.address = request.data.get("address", "")
            profile.save()

    except IntegrityError:
        return error_response(
            "REGISTRATION_FAILED",
            "The account could not be created.",
        )

    return Response(
        {
            "status": "created",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            },
        },
        status=HTTP_201_CREATED,
    )


# ---------------------------------------------------------------------------
# Login
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([LoginThrottle])
def login(request):
    """
    Authenticate and issue JWT cookies only (no tokens in JSON body).
    """
    email = request.data.get("email", "").lower().strip()
    password = request.data.get("password", "")

    if not email or not password:
        return error_response("INVALID_CREDENTIALS", "Invalid credentials.")

    try:
        user_obj = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return error_response("INVALID_CREDENTIALS", "Invalid credentials.")

    user = authenticate(username=user_obj.username, password=password)

    if user is None or not user.is_active:
        return error_response("INVALID_CREDENTIALS", "Invalid credentials.")

    refresh = RefreshToken.for_user(user)

    response = Response(
        {
            "status": "ok",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            },
        },
        status=HTTP_200_OK,
    )
    return set_auth_cookies(response, refresh)


# ---------------------------------------------------------------------------
# Refresh
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([AllowAny])
def refresh(request):
    """
    Refresh the access token using the refresh HttpOnly cookie.
    """
    refresh_token = request.COOKIES.get("refresh")

    if not refresh_token:
        return error_response(
            "REFRESH_TOKEN_MISSING",
            "Refresh token is missing.",
            status=HTTP_401_UNAUTHORIZED,
        )

    try:
        token = RefreshToken(refresh_token)
        response = Response({"status": "ok"}, status=HTTP_200_OK)
        secure = _cookie_secure()

        response.set_cookie(
            key="access",
            value=str(token.access_token),
            max_age=ACCESS_COOKIE_MAX_AGE,
            httponly=True,
            samesite="Lax",
            secure=secure,
            path="/",
        )
        return response

    except TokenError:
        response = error_response(
            "REFRESH_TOKEN_INVALID",
            "Refresh token is invalid or expired.",
            status=HTTP_401_UNAUTHORIZED,
        )
        return clear_auth_cookies(response)


# ---------------------------------------------------------------------------
# Current user
# ---------------------------------------------------------------------------

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    """Return the currently authenticated user and profile."""
    user = request.user
    profile, _ = UserProfile.objects.get_or_create(user=user)

    return Response(
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "profile": {
                "role": profile.role,
                "institution": profile.institution,
                "country": profile.country,
                "address": profile.address,
            },
        },
        status=HTTP_200_OK,
    )


# ---------------------------------------------------------------------------
# Logout
# ---------------------------------------------------------------------------

@api_view(["POST"])
@permission_classes([AllowAny])
def logout(request):
    """Clear authentication cookies."""
    response = Response({"status": "ok"}, status=HTTP_200_OK)
    return clear_auth_cookies(response)