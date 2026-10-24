from django.contrib import admin

# Register your models here.
from .models import (
    SoilSampleDepth,
    SoilSampleType,
    FieldSoilSample,
    FieldSoilSampleImage
)

admin.site.register(SoilSampleDepth)
admin.site.register(SoilSampleType)
admin.site.register(FieldSoilSample)
admin.site.register(FieldSoilSampleImage)