from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import SiteViewSet, FarmingSystemViewSet

router = DefaultRouter()
router.register(r"sites", SiteViewSet, basename="site")
router.register(r"farming-systems", FarmingSystemViewSet)

urlpatterns = router.urls

