import math

from django.contrib.gis.geos import Polygon
from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated

from .models import FarmingSystem, Site
from .serializers import FarmingSystemSerializer, SiteSerializer


class FarmingSystemViewSet(viewsets.ModelViewSet):
    queryset = FarmingSystem.objects.all()
    serializer_class = FarmingSystemSerializer


def parse_bbox(value: str) -> Polygon:

    try:
        west, south, east, north = [float(v) for v in value.split(",")]
    except ValueError:
        raise ValidationError({"bbox": "Format: west,south,east,north"})

    if not all(math.isfinite(v) for v in (west, south, east, north)):
        raise ValidationError({"bbox": "Values must be finite numbers."})

    west, east = max(-180.0, west), min(180.0, east)
    south, north = max(-90.0, south), min(90.0, north)

    if west > east or south > north:
        raise ValidationError({"bbox": "Expected west <= east and south <= north."})

    poly = Polygon.from_bbox((west, south, east, north))
    poly.srid = 4326
    return poly


class SiteViewSet(viewsets.ModelViewSet):
    serializer_class = SiteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        params = self.request.query_params

        qs = Site.objects.select_related("project", "farming_system")
        qs = qs.filter(project__owner=self.request.user)

        project_id = params.get("project")
        if project_id:
            qs = qs.filter(project_id=project_id)

        bbox = params.get("bbox")  # west,south,east,north
        if bbox:
            qs = qs.filter(location__intersects=parse_bbox(bbox))

        return qs.order_by("id")  

    def paginate_queryset(self, queryset):
        if "bbox" in self.request.query_params:
            return None
        return super().paginate_queryset(queryset)