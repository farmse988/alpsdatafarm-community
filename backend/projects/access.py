"""Project-level access rules shared by all API views.

One definition of "who may read / write a project", used by every resource
that belongs to a project (sites, samples, images, laboratory analyses).

Read:   project owner, user with a ProjectAccess record (any right),
        user who is a ProjectMember (any role).
Write:  project owner, ProjectAccess right "write" or "admin",
        ProjectMember role "editor".
Delete of a whole project stays with the owner (see projects/views.py).

Objects of projects the user may not read are invisible (HTTP 404).
Objects the user may read but not write answer HTTP 403 on changes.
"""
from django.db.models import Q
from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import Project

WRITE_RIGHTS = ("write", "admin")   # ProjectAccess.access_rights
WRITE_ROLES = ("editor",)           # ProjectMember.role


def readable_projects(user):
    if not user.is_authenticated:
        return Project.objects.none()
    return Project.objects.filter(
        Q(owner=user) | Q(access_list__user=user) | Q(members__user=user)
    ).distinct()


def writable_projects(user):
    if not user.is_authenticated:
        return Project.objects.none()
    return Project.objects.filter(
        Q(owner=user)
        | Q(access_list__user=user, access_list__access_rights__in=WRITE_RIGHTS)
        | Q(members__user=user, members__role__in=WRITE_ROLES)
    ).distinct()


class ProjectScopedViewSet(viewsets.ModelViewSet):
    """Base class for resources that belong to a project.

    Subclasses set:
      queryset         base queryset (with select_related as needed)
      project_lookup   ORM path from the model to its project,
                       e.g. "site__project"
    and implement project_id_of(obj). check_references() validates the
    foreign keys sent by the client.
    """

    permission_classes = [IsAuthenticated]
    project_lookup = None

    def get_queryset(self):
        qs = super().get_queryset().filter(
            **{f"{self.project_lookup}__in": readable_projects(self.request.user)}
        )
        raw = self.request.query_params.get("project")
        if raw is not None:
            if not raw.isdigit():
                return qs.none()
            qs = qs.filter(**{f"{self.project_lookup}_id": int(raw)})
        return qs

    def project_id_of(self, obj):
        raise NotImplementedError

    def check_references(self, serializer):
        """Validate that referenced objects belong to writable projects."""

    def require_write(self, project_id):
        allowed = (
            project_id is not None
            and writable_projects(self.request.user).filter(pk=project_id).exists()
        )
        if not allowed:
            raise PermissionDenied("Write access to this project is required.")

    def perform_create(self, serializer):
        self.check_references(serializer)
        serializer.save()

    def perform_update(self, serializer):
        self.require_write(self.project_id_of(serializer.instance))
        self.check_references(serializer)
        serializer.save()

    def perform_destroy(self, instance):
        self.require_write(self.project_id_of(instance))
        instance.delete()