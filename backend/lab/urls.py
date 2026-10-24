from rest_framework.routers import DefaultRouter

from .views import (
    LabDeviceViewSet,
    LabAnalysisTypeViewSet,
    LabAnalysisViewSet,
)

router = DefaultRouter()

router.register(r"devices", LabDeviceViewSet, basename="lab-device")
router.register(r"types", LabAnalysisTypeViewSet, basename="lab-type")
router.register(r"analyses", LabAnalysisViewSet, basename="lab-analysis")

urlpatterns = router.urls