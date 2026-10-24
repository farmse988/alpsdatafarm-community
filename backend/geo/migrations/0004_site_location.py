from django.contrib.gis.geos import Point
from django.contrib.gis.db import models as gis_models
from django.db import migrations, models


def copy_coordinates_to_location(apps, schema_editor):
    Site = apps.get_model("geo", "Site")
    for site in Site.objects.only("pk", "lat", "lng").iterator():
        if site.lat is None or site.lng is None:
            raise ValueError(f"Site {site.pk} has no coordinates to migrate.")
        site.location = Point(site.lng, site.lat, srid=4326)
        site.save(update_fields=["location"])


def copy_location_to_coordinates(apps, schema_editor):
    Site = apps.get_model("geo", "Site")
    for site in Site.objects.only("pk", "location").iterator():
        if site.location is None:
            raise ValueError(f"Site {site.pk} has no location to migrate.")
        site.lat = site.location.y
        site.lng = site.location.x
        site.save(update_fields=["lat", "lng"])


class Migration(migrations.Migration):

    dependencies = [
        ("geo", "0003_delete_sitemember"),
    ]

    operations = [
        migrations.AlterField(
            model_name="site",
            name="lat",
            field=models.FloatField(null=True),
        ),
        migrations.AlterField(
            model_name="site",
            name="lng",
            field=models.FloatField(null=True),
        ),
        migrations.AddField(
            model_name="site",
            name="location",
            field=gis_models.PointField(null=True, srid=4326, spatial_index=True),
        ),
        migrations.RunPython(
            copy_coordinates_to_location,
            copy_location_to_coordinates,
        ),
        migrations.AlterField(
            model_name="site",
            name="location",
            field=gis_models.PointField(srid=4326, spatial_index=True),
        ),
        migrations.RemoveField(
            model_name="site",
            name="lat",
        ),
        migrations.RemoveField(
            model_name="site",
            name="lng",
        ),
    ]
