import math

from django.contrib.gis.geos import Polygon
from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser, IsAuthenticated

from projects.access import ProjectScopedViewSet

from .models import FarmingSystem, Site
from .serializers import FarmingSystemSerializer, SiteSerializer


class FarmingSystemViewSet(viewsets.ModelViewSet):
    """Farming systems are shared reference data without an owner.
    Authenticated users may list, read and add entries; changing or deleting
    a shared entry is reserved for administrators."""

    queryset = FarmingSystem.objects.all()
    serializer_class = FarmingSystemSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "create"):
            return [IsAuthenticated()]
        return [IsAdminUser()]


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


class SiteViewSet(ProjectScopedViewSet):
    """Sites of every project the user may read (owner, access record or
    membership). Creating or changing a site requires write access to the
    project; the same rule as for the analytical export applies to reading."""

    queryset = Site.objects.select_related("project", "farming_system")
    serializer_class = SiteSerializer
    project_lookup = "project"

    def project_id_of(self, obj):
        return obj.project_id

    def check_references(self, serializer):
        project = serializer.validated_data.get(
            "project", getattr(serializer.instance, "project", None)
        )
        self.require_write(project.pk if project else None)

    def get_queryset(self):
        qs = super().get_queryset()  # project scope and ?project=<id>

        bbox = self.request.query_params.get("bbox")  # west,south,east,north
        if bbox:
            qs = qs.filter(location__intersects=parse_bbox(bbox))

        return qs.order_by("id")

    def paginate_queryset(self, queryset):
        if "bbox" in self.request.query_params:
            return None
        return super().paginate_queryset(queryset)