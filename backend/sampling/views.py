from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser, IsAuthenticated

from projects.access import ProjectScopedViewSet

from .models import (
    FieldSoilSample,
    FieldSoilSampleImage,
    SoilSampleDepth,
    SoilSampleType,
)
from .serializers import (
    FieldSoilSampleImageSerializer,
    FieldSoilSampleSerializer,
    SoilSampleDepthSerializer,
    SoilSampleTypeSerializer,
)


class SharedReferenceDataViewSet(viewsets.ModelViewSet):
    """Depth levels and sample types are shared reference data without an
    owner. Authenticated users may list, read and add entries (the
    ingestion scripts create depth levels); changing or deleting a shared
    entry is reserved for administrators."""

    def get_permissions(self):
        if self.action in ("list", "retrieve", "create"):
            return [IsAuthenticated()]
        return [IsAdminUser()]


class SoilSampleDepthViewSet(SharedReferenceDataViewSet):
    queryset = SoilSampleDepth.objects.all()
    serializer_class = SoilSampleDepthSerializer


class SoilSampleTypeViewSet(SharedReferenceDataViewSet):
    queryset = SoilSampleType.objects.all()
    serializer_class = SoilSampleTypeSerializer


class FieldSoilSampleViewSet(ProjectScopedViewSet):
    queryset = FieldSoilSample.objects.select_related(
        "site",
        "site__farming_system",
        "depth",
        "soil_sample_type",
    )
    serializer_class = FieldSoilSampleSerializer
    project_lookup = "site__project"

    def project_id_of(self, obj):
        return obj.site.project_id

    def check_references(self, serializer):
        site = serializer.validated_data.get(
            "site", getattr(serializer.instance, "site", None)
        )
        self.require_write(site.project_id if site else None)


class FieldSoilSampleImageViewSet(ProjectScopedViewSet):
    queryset = FieldSoilSampleImage.objects.select_related(
        "field_soil_sample", "field_soil_sample__site"
    )
    serializer_class = FieldSoilSampleImageSerializer
    project_lookup = "field_soil_sample__site__project"

    def project_id_of(self, obj):
        return obj.field_soil_sample.site.project_id

    def check_references(self, serializer):
        sample = serializer.validated_data.get(
            "field_soil_sample", getattr(serializer.instance, "field_soil_sample", None)
        )
        self.require_write(sample.site.project_id if sample else None)