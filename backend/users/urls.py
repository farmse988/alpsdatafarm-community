from django.urls import path
from .views import user_exists

urlpatterns = [
    path("exists/", user_exists),
]