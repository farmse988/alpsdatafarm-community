from rest_framework.routers import DefaultRouter

from .views import (
    SoilSampleDepthViewSet,
    SoilSampleTypeViewSet,
    FieldSoilSampleViewSet,
    FieldSoilSampleImageViewSet,
)

router = DefaultRouter()

router.register(r"depths", SoilSampleDepthViewSet)
router.register(r"sample-types", SoilSampleTypeViewSet)
router.register(r"samples", FieldSoilSampleViewSet, basename="field-soil-sample")
router.register(r"sample-images", FieldSoilSampleImageViewSet, basename="field-soil-sample-image")

urlpatterns = router.urls