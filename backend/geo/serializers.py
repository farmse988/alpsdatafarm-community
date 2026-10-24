import math

from django.contrib.gis.geos import Point
from rest_framework import serializers

from projects.models import Project
from .models import FarmingSystem, Site


class FarmingSystemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmingSystem
        fields = "__all__"


class SiteSerializer(serializers.ModelSerializer):
    farming_system = FarmingSystemSerializer(read_only=True)
    farming_system_id = serializers.PrimaryKeyRelatedField(
        queryset=FarmingSystem.objects.all(),
        source="farming_system",
        write_only=True,
    )
    lat = serializers.FloatField(min_value=-90, max_value=90)
    lng = serializers.FloatField(min_value=-180, max_value=180)

    class Meta:
        model = Site
        fields = ["id", "name", "lat", "lng", "project",
                  "farming_system", "farming_system_id"]

    def validate_lat(self, value):
        if not math.isfinite(value):
            raise serializers.ValidationError("Must be a finite number.")
        return value

    def validate_lng(self, value):
        if not math.isfinite(value):
            raise serializers.ValidationError("Must be a finite number.")
        return value

    def validate_project(self, project):
        if project.owner_id != self.context["request"].user.id:
            raise serializers.ValidationError("You do not own this project.")
        return project

    def create(self, validated_data):
        lat = validated_data.pop("lat")
        lng = validated_data.pop("lng")
        validated_data["location"] = Point(lng, lat, srid=4326)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        lat = validated_data.pop("lat", instance.lat)
        lng = validated_data.pop("lng", instance.lng)
        validated_data["location"] = Point(lng, lat, srid=4326)
        return super().update(instance, validated_data)