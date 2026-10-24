from django.db import models
from django.conf import settings


class LabDevice(models.Model):
    name = models.CharField(max_length=70)
    location = models.CharField(max_length=200)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lab_devices"
    )

    is_public = models.BooleanField(default=False)


class LabAnalysisType(models.Model):
    lab_device = models.ForeignKey(LabDevice, on_delete=models.CASCADE)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lab_analysis_types"
    )

    name = models.CharField(max_length=255)
    method = models.CharField(max_length=250)
    unit = models.CharField(max_length=70)

    is_public = models.BooleanField(default=False)


class LabAnalysis(models.Model):
    field_soil_sample = models.ForeignKey(
        "sampling.FieldSoilSample", null=True, on_delete=models.CASCADE
    )
    analysis_type = models.ForeignKey(LabAnalysisType, on_delete=models.CASCADE)
    raw_data = models.FloatField(null=True)
    final_data = models.FloatField()
    lab_id = models.IntegerField(null=True)
    date = models.DateField()
    comment = models.CharField(max_length=300, blank=True, null=True)