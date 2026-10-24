from django.contrib import admin

# Register your models here.
from .models import LabDevice, LabAnalysisType, LabAnalysis

admin.site.register(LabDevice)
admin.site.register(LabAnalysisType)
admin.site.register(LabAnalysis)