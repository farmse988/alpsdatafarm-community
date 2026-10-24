from django.db.models import Q
from django.conf import settings
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import LabDevice, LabAnalysisType, LabAnalysis
from .serializers import LabDeviceSerializer, LabAnalysisTypeSerializer, LabAnalysisSerializer



class LabDeviceViewSet(viewsets.ModelViewSet):
    queryset = LabDevice.objects.all()
    serializer_class = LabDeviceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LabDevice.objects.filter(
            Q(is_public=True) | Q(created_by=self.request.user)
        )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class LabAnalysisTypeViewSet(viewsets.ModelViewSet):
    queryset = LabAnalysisType.objects.all()
    serializer_class = LabAnalysisTypeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return LabAnalysisType.objects.select_related("lab_device").filter(
            Q(is_public=True) | Q(created_by=self.request.user)
        )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)



class LabAnalysisViewSet(viewsets.ModelViewSet):
    queryset = LabAnalysis.objects.select_related(
        "analysis_type",
        "field_soil_sample"
    )
    serializer_class = LabAnalysisSerializer
    permission_classes = [IsAuthenticated]