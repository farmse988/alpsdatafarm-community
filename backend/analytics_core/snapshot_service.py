"""
Snapshot creation and verification.

A snapshot stores the canonical JSON payload of a project-scoped export
together with its SHA-256 digest. Verification answers two questions:

  1. match                 - does the live export still hash to the digest?
  2. stored_payload_intact - does the stored file still hash to the digest?

The digest is always SHA-256 over canonical_bytes(rows), which is exactly
what canonical.sha256_hex(rows) computes.
"""

import hashlib
import logging

from django.core.files.base import ContentFile
from django.db import transaction

from analytics_core.canonical import (
    CANONICALIZATION_VERSION,
    canonical_bytes,
    sha256_hex,
)
from analytics_core.export_rows import export_rows
from analytics_core.models import Snapshot
from analytics_core.services import AnalyticsQueryService

logger = logging.getLogger(__name__)


def create_snapshot(*, user, project_id: int):
    """
    Freeze the current export of one project.

    Returns the Snapshot, or None if the project does not exist or the user
    has no access (the caller answers 404 in both cases).
    """
    service = AnalyticsQueryService(user)
    if not service.projects.filter(pk=project_id).exists():
        return None

    rows = export_rows(service, project_id)
    payload = canonical_bytes(rows)
    # identical to sha256_hex(rows), but guaranteed to match the stored bytes
    digest = hashlib.sha256(payload).hexdigest()

    snap = Snapshot(
        project_id=project_id,
        created_by=user,
        query={"project": project_id},
        schema_version="export-v1",
        canonicalization_version=CANONICALIZATION_VERSION,
        n_rows=len(rows),
        sha256=digest,
        format="json",
        source_state={"n_rows": len(rows)},
    )

    saved_name = None
    try:
        with transaction.atomic():
            # The storage backend writes the file; no manual copy is needed.
            snap.file.save(f"{digest}.json", ContentFile(payload), save=False)
            saved_name = snap.file.name
            snap.save()
    except Exception:
        # Do not leave an orphaned file behind if the database write fails.
        if saved_name:
            try:
                snap.file.storage.delete(saved_name)
            except Exception:
                logger.exception(
                    "Could not remove orphaned snapshot file %s", saved_name
                )
        raise

    return snap


def _stored_payload_status(snap):
    """
    Re-hash the stored file and compare it with the recorded digest.
    Returns (intact: bool, error: str | None).
    """
    if not snap.file:
        return False, "no stored file"
    try:
        snap.file.open("rb")
        try:
            data = snap.file.read()
        finally:
            snap.file.close()
    except (FileNotFoundError, OSError, ValueError):
        return False, "stored file missing or unreadable"
    return hashlib.sha256(data).hexdigest() == snap.sha256, None


def verify_snapshot(*, user, snapshot_id):
    """
    Compare a snapshot with the live export and with its own stored payload.

    Returns None if the snapshot does not exist or the user has no access
    to its project (the caller answers 404 in both cases).
    """
    snap = Snapshot.objects.filter(pk=snapshot_id).first()
    if snap is None:
        return None

    service = AnalyticsQueryService(user)
    if not service.projects.filter(pk=snap.project_id).exists():
        return None

    rows = export_rows(service, snap.project_id)
    live = sha256_hex(rows)
    stored_ok, stored_error = _stored_payload_status(snap)

    return {
        "snapshot_id": str(snap.id),
        # live export vs. recorded digest
        "match": live == snap.sha256,
        "snapshot_sha256": snap.sha256,
        "live_sha256": live,
        "n_rows_snapshot": snap.n_rows,
        "n_rows_live": len(rows),
        # stored payload vs. recorded digest
        "stored_payload_intact": stored_ok,
        "stored_payload_error": stored_error,
        # a mismatch can also come from a changed canonicalisation
        "canonicalization_snapshot": snap.canonicalization_version,
        "canonicalization_current": CANONICALIZATION_VERSION,
    }