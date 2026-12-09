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
        """
        Eigene Projekte + freigegebene Projekte
        """

        owned = Project.objects.filter(owner=self.request.user)

        shared = Project.objects.filter(
            members__user=self.request.user
        )

        return (
            (owned | shared)
            .distinct()
            .select_related("category")
        )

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

        members = (
            ProjectMember.objects
            .filter(project=project)
            .select_related("user")
        )

        return Response([
            {
                "id": m.id,
                "user": {
                    "id": m.user.id,
                    "email": m.user.email,
                    "username": m.user.username,
                },
                "role": m.role,
            }
            for m in members
        ])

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

        
        if project.owner != request.user:
            return Response(
                {"error": "Forbidden"},
                status=403
            )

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

        if not self._can_edit(project):
            raise PermissionDenied("Read-only access")

        project.visibility = request.data.get("visibility", project.visibility)
        project.data_license = request.data.get("data_license", project.data_license)
        project.save()

        return Response({
            "visibility": project.visibility,
            "data_license": project.data_license
        })
    
    def _can_edit(self, project):
        user = self.request.user
        return (
            project.owner_id == user.id
            or project.members.filter(user=user, role="editor").exists()
        )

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
class ProjectCategoryViewSet(viewsets.ModelViewSet):
    queryset = ProjectCategory.objects.all()
    serializer_class = ProjectCategorySerializer
    permission_classes = [IsAuthenticated]


