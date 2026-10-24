from rest_framework import viewsets
from .models import (
    SoilSampleDepth,
    SoilSampleType,
    FieldSoilSample,
    FieldSoilSampleImage
)
from .serializers import (
    SoilSampleDepthSerializer,
    SoilSampleTypeSerializer,
    FieldSoilSampleSerializer,
    FieldSoilSampleImageSerializer
)


class SoilSampleDepthViewSet(viewsets.ModelViewSet):
    queryset = SoilSampleDepth.objects.all()
    serializer_class = SoilSampleDepthSerializer


class SoilSampleTypeViewSet(viewsets.ModelViewSet):
    queryset = SoilSampleType.objects.all()
    serializer_class = SoilSampleTypeSerializer


from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

class FieldSoilSampleViewSet(viewsets.ModelViewSet):
    serializer_class = FieldSoilSampleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        project_id = self.request.query_params.get("project")

        qs = FieldSoilSample.objects.select_related(
            "site",
            "site__farming_system",
            "depth",
            "soil_sample_type"
        ).filter(site__project__owner=self.request.user)

        if project_id:
            qs = qs.filter(site__project_id=project_id)

        return qs

class FieldSoilSampleImageViewSet(viewsets.ModelViewSet):
    serializer_class = FieldSoilSampleImageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return FieldSoilSampleImage.objects.filter(
            field_soil_sample__site__project__owner=self.request.user
        )