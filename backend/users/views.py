from django.shortcuts import render

# Create your views here.
from django.contrib.auth import get_user_model
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

User = get_user_model()

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_exists(request):
    email = request.GET.get("email", "").lower().strip()
    exists = User.objects.filter(email=email).exists()

    return Response({"exists": exists})



from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from projects.models import ProjectAccess
from rest_framework import viewsets

User = get_user_model()


class ProjectViewSet(viewsets.ModelViewSet):

    ...

    @action(detail=True, methods=["POST"])
    def share(self, request, pk=None):
        email = request.data.get("email", "").lower().strip()

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

        project = self.get_object()

        access, created = ProjectAccess.objects.get_or_create(
            user=user,
            project=project,
            defaults={"access_rights": "read"}
        )

        if not created:
            return Response({"message": "Already shared"}, status=200)

        return Response({"message": "User added"}, status=201)



