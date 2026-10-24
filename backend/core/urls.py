from django.urls import path
from .views import register, login, logout, me, refresh


urlpatterns = [
    path("register/", register, name="auth-register"),
    path("login/", login, name="auth-login"),
    path("refresh/", refresh, name="auth-refresh"),
    path("logout/", logout, name="auth-logout"),
    path("me/", me, name="auth-me"),
]