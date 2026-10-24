import os
import tempfile
from pathlib import Path

from django.conf import settings
from django.core.files import File

from analytics_core.canonical import CANONICALIZATION_VERSION, canonical_bytes, sha256_hex
from analytics_core.models import Snapshot
from analytics_core.services import AnalyticsQueryService
from analytics_core.export_rows import export_rows


def create_snapshot(*, user, project_id: int) -> Snapshot:
    service = AnalyticsQueryService(user)
    if not service.projects.filter(pk=project_id).exists():
        return None  # Caller → 404

    rows = export_rows(service, project_id)
    digest = sha256_hex(rows)
    payload = canonical_bytes(rows)

    media = Path(settings.MEDIA_ROOT) / "snapshots"
    media.mkdir(parents=True, exist_ok=True)
    final_path = media / f"{digest}.json"

    # atomic write
    fd, tmp_name = tempfile.mkstemp(dir=media, prefix="snap_", suffix=".tmp")
    try:
        with os.fdopen(fd, "wb") as tmp:
            tmp.write(payload)
            tmp.flush()
            os.fsync(tmp.fileno())
        os.replace(tmp_name, final_path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise

    with open(final_path, "rb") as f:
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
        snap.file.save(f"{digest}.json", File(f), save=True)
    return snap




def verify_snapshot(*, user, snapshot_id):
    from analytics_core.models import Snapshot
    from analytics_core.services import AnalyticsQueryService
    from analytics_core.export_rows import export_rows
    from analytics_core.canonical import sha256_hex

    snap = Snapshot.objects.filter(pk=snapshot_id).first()
    if not snap:
        return None
    service = AnalyticsQueryService(user)
    if not service.projects.filter(pk=snap.project_id).exists():
        return None
    rows = export_rows(service, snap.project_id)
    live = sha256_hex(rows)
    return {
        "snapshot_id": str(snap.id),
        "match": live == snap.sha256,
        "snapshot_sha256": snap.sha256,
        "live_sha256": live,
        "n_rows_snapshot": snap.n_rows,
        "n_rows_live": len(rows),
    }