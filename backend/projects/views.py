from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from rest_framework.decorators import action

from django.contrib.auth import get_user_model

from core.feature_flags import feature_enabled

from django.db.models.deletion import ProtectedError
from rest_framework import status
from rest_framework.exceptions import PermissionDenied, APIException

from analytics_core.models import Snapshot 

from .access import readable_projects, writable_projects

from .models import (
    Project,
    ProjectCategory,
    ProjectMember,
)

from .serializers import (
    ProjectSerializer,
    ProjectCategorySerializer,
)

User = get_user_model()




class ProjectHasSnapshots(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = (
        "This project has snapshots. Delete the snapshots first, "
        "then delete the project."
    )
    default_code = "project_has_snapshots"


# =====================================
# PROJECTS
# =====================================
class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            readable_projects(self.request.user)
            .select_related("category")
            .distinct()
        )

    def _can_edit(self, project):
        return writable_projects(self.request.user).filter(pk=project.pk).exists()

    def perform_create(self, serializer):
        if not feature_enabled("project_create"):
            raise PermissionDenied("Not allowed")

        project = serializer.save(owner=self.request.user)

        # owner automatisch member
        ProjectMember.objects.create(
            user=self.request.user,
            project=project,
            role="editor"
        )

    # =====================================
    # SHARE PROJECT
    # =====================================
    @action(detail=True, methods=["POST"])
    def share(self, request, pk=None):

        project = self.get_object()

    

        # Only the project owner may share the project.
        if project.owner_id != request.user.id:
            return Response({"error": "Forbidden"}, status=403)

        email = request.data.get("email", "").lower().strip()

        try:
            user = User.objects.get(email=email)

        except User.DoesNotExist:
            return Response(
                {"error": "User not found"},
                status=404
            )

        if user == request.user:
            return Response(
                {"error": "Cannot share with yourself"},
                status=400
            )

        member, created = ProjectMember.objects.get_or_create(
            project=project,
            user=user,
            defaults={"role": "viewer"}
        )

        if not created:
            return Response(
                {"message": "Already member"},
                status=200
            )

        return Response(
            {"message": "User added"},
            status=201
        )

    # =====================================
    # MEMBERS
    # =====================================
    @action(detail=True, methods=["GET"])
    def members(self, request, pk=None):
        project = self.get_object()
        can_edit = self._can_edit(project)

        members = (
            ProjectMember.objects
            .filter(project=project)
            .select_related("user")
        )

        data = []
        for m in members:
            user_payload = {
                "id": m.user.id,
                "username": m.user.username,
            }
            if can_edit:
                user_payload["email"] = m.user.email
            data.append({
                "id": m.id,
                "user": user_payload,
                "role": m.role,
            })
        return Response(data)

    # =====================================
    # REMOVE MEMBER
    # =====================================
    @action(
        detail=True,
        methods=["DELETE"],
        url_path=r"members/(?P<member_id>[^/.]+)"
    )
    def remove_member(self, request, pk=None, member_id=None):

        project = self.get_object()

        
        if project.owner_id != request.user.id:
            return Response({"error": "Forbidden"}, status=403)

        deleted, _ = ProjectMember.objects.filter(
            id=member_id,
            project=project
        ).delete()

        if deleted == 0:
            return Response(
                {"error": "Not found"},
                status=404
            )

        return Response({"status": "removed"})


    @action(detail=True, methods=["PATCH"])
    def license(self, request, pk=None):
        project = self.get_object()

        # Nur Eigentümer darf visibility / data_license ändern
        if project.owner_id != request.user.id:
            raise PermissionDenied(
                "Only the project owner may change license settings"
            )

        allowed = {
            k: v
            for k, v in request.data.items()
            if k in ("visibility", "data_license")
        }
        serializer = self.get_serializer(project, data=allowed, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            "visibility": project.visibility,
            "data_license": project.data_license,
        })

    def perform_update(self, serializer):
        if not self._can_edit(serializer.instance):
            raise PermissionDenied("Read-only access")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id:
            raise PermissionDenied("Only the owner can delete a project")

        
        if Snapshot.objects.filter(project=instance).exists():
            raise ProjectHasSnapshots()

        try:
            instance.delete()
        except ProtectedError:
            raise ProjectHasSnapshots()


# =====================================
# PROJECT CATEGORIES
# =====================================
class ProjectCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ProjectCategory.objects.all().order_by("id")
    serializer_class = ProjectCategorySerializer
    permission_classes = [IsAuthenticated]




