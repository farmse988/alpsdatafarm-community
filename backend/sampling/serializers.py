from rest_framework import serializers
from .models import (
    SoilSampleDepth,
    SoilSampleType,
    FieldSoilSample,
    FieldSoilSampleImage
)


class SoilSampleDepthSerializer(serializers.ModelSerializer):
    class Meta:
        model = SoilSampleDepth
        fields = "__all__"


class SoilSampleTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = SoilSampleType
        fields = "__all__"


class FieldSoilSampleSerializer(serializers.ModelSerializer):
    site_name = serializers.CharField(source="site.name", read_only=True)
    farming_system = serializers.CharField(source="site.farming_system.name", read_only=True)
    depth_label = serializers.CharField(source="depth.label", read_only=True)
    soil_sample_type_name = serializers.CharField(source="soil_sample_type.name", read_only=True)

    class Meta:
        model = FieldSoilSample
        fields = [
            "id", "site", "site_name", "farming_system",
            "depth", "depth_label",
            "soil_sample_type", "soil_sample_type_name",
            "sampling_date", "lab_id", "comment"
        ]


class FieldSoilSampleImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = FieldSoilSampleImage
        fields = "__all__"