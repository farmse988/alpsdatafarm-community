from django.contrib import admin
from .models import Snapshot

@admin.register(Snapshot)
class SnapshotAdmin(admin.ModelAdmin):
    list_display = ("id", "project", "n_rows", "sha256", "created_at")
    readonly_fields = ("sha256", "n_rows", "file", "created_at")