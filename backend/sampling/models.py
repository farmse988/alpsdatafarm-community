from django.db import models


class SoilSampleDepth(models.Model):
    upper_boundary = models.FloatField()
    lower_boundary = models.FloatField()
    label = models.CharField(max_length=50)


class SoilSampleType(models.Model):
    name = models.CharField(max_length=255)


class FieldSoilSample(models.Model):
    site = models.ForeignKey("geo.Site", on_delete=models.CASCADE)
    depth = models.ForeignKey(SoilSampleDepth, null=True, on_delete=models.SET_NULL)
    soil_sample_type = models.ForeignKey(SoilSampleType, on_delete=models.PROTECT)

    sampling_date = models.DateField()
    lab_id = models.IntegerField()
    comment = models.TextField(blank=True, null=True)


class FieldSoilSampleImage(models.Model):
    field_soil_sample = models.ForeignKey(FieldSoilSample, on_delete=models.CASCADE)
    image = models.CharField(max_length=255)
    caption = models.CharField(max_length=255, blank=True, null=True)