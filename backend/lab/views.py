from django.db.models import Q
from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from projects.access import ProjectScopedViewSet

from .models import LabAnalysis, LabAnalysisType, LabDevice
from .serializers import (
    LabAnalysisSerializer,
    LabAnalysisTypeSerializer,
    LabDeviceSerializer,
)


class CreatorOwnedMixin:
    """Public objects are readable by every authenticated user; only the
    creator may change or delete them. `created_by` cannot be changed."""

    def get_queryset(self):
        return super().get_queryset().filter(
            Q(is_public=True) | Q(created_by=self.request.user)
        )

    def require_creator(self, obj):
        if obj.created_by_id != self.request.user.id:
            raise PermissionDenied("Only the creator may change this object.")

    def perform_create(self, serializer):
        self.check_references(serializer)
        serializer.save(created_by=self.request.user)

    def perform_update(self, serializer):
        self.require_creator(serializer.instance)
        self.check_references(serializer)
        serializer.save(created_by=serializer.instance.created_by)

    def perform_destroy(self, instance):
        self.require_creator(instance)
        instance.delete()

    def check_references(self, serializer):
        pass


class LabDeviceViewSet(CreatorOwnedMixin, viewsets.ModelViewSet):
    queryset = LabDevice.objects.all()
    serializer_class = LabDeviceSerializer
    permission_classes = [IsAuthenticated]


class LabAnalysisTypeViewSet(CreatorOwnedMixin, viewsets.ModelViewSet):
    queryset = LabAnalysisType.objects.select_related("lab_device")
    serializer_class = LabAnalysisTypeSerializer
    permission_classes = [IsAuthenticated]

    def check_references(self, serializer):
        device = serializer.validated_data.get("lab_device")
        if device is not None and not (
            device.is_public or device.created_by_id == self.request.user.id
        ):
            raise PermissionDenied("This laboratory device is not available.")


class LabAnalysisViewSet(ProjectScopedViewSet):
    queryset = LabAnalysis.objects.select_related(
        "analysis_type",
        "field_soil_sample",
        "field_soil_sample__site",
    )
    serializer_class = LabAnalysisSerializer
    project_lookup = "field_soil_sample__site__project"

    def project_id_of(self, obj):
        return obj.field_soil_sample.site.project_id

    def check_references(self, serializer):
        data = serializer.validated_data
        instance = serializer.instance

        sample = data.get("field_soil_sample", getattr(instance, "field_soil_sample", None))
        self.require_write(sample.site.project_id if sample else None)

        analysis_type = data.get("analysis_type", getattr(instance, "analysis_type", None))
        if analysis_type is not None and not (
            analysis_type.is_public
            or analysis_type.created_by_id == self.request.user.id
        ):
            raise PermissionDenied("This analysis type is not available.")