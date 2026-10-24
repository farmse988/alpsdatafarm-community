from django.contrib.gis.db import models as gis_models
from django.db import models

# Create your models here.

from django.contrib.auth import get_user_model
User = get_user_model()


class FarmingSystem(models.Model):
    name = models.CharField(max_length=255)


class Site(models.Model):
    name = models.CharField(max_length=255)
    location = gis_models.PointField(srid=4326, spatial_index=True)  # GiST-Index

    project = models.ForeignKey("projects.Project", on_delete=models.CASCADE)
    farming_system = models.ForeignKey(FarmingSystem, on_delete=models.PROTECT)

    @property
    def lat(self) -> float:
        return self.location.y

    @property
    def lng(self) -> float:
        return self.location.x

