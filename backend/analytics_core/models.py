import uuid
from django.conf import settings
from django.db import models


class Snapshot(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.PROTECT,
        related_name="snapshots",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="snapshots",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    query = models.JSONField(default=dict)
    schema_version = models.CharField(max_length=32, default="export-v1")
    canonicalization_version = models.CharField(max_length=32, default="c1")

    n_rows = models.PositiveIntegerField()
    sha256 = models.CharField(max_length=64, db_index=True)
    format = models.CharField(max_length=16, default="json")

    file = models.FileField(upload_to="snapshots/")
    source_state = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Snapshot {self.id} ({self.sha256[:12]}…)"