from rest_framework import serializers
from .models import LabDevice, LabAnalysisType, LabAnalysis


class LabDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabDevice
        fields = ["id", "name", "location", "is_public"]

class LabAnalysisTypeSerializer(serializers.ModelSerializer):
    lab_device = LabDeviceSerializer(read_only=True)
    lab_device_id = serializers.PrimaryKeyRelatedField(
        queryset=LabDevice.objects.all(),
        source="lab_device",
        write_only=True
    )

    class Meta:
        model = LabAnalysisType
        fields = ["id", "name", "method", "unit", "lab_device", "lab_device_id", "is_public"]

class LabAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabAnalysis
        fields = "__all__"