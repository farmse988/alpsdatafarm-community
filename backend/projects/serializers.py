from rest_framework import serializers
from .models import Project, ProjectCategory


class ProjectSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(
        queryset=ProjectCategory.objects.all()
    )
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "id",
            "name",
            "category",
            "config",
            "visibility",
            "linking_mode",
            "is_public",
            "allow_data_merge",
            "data_license",
            "created_at",
            "is_owner",
        ]
        read_only_fields = ["created_at", "is_owner"]

    def get_is_owner(self, obj):
        request = self.context.get("request")
        return bool(request and obj.owner_id == request.user.id)

    def to_representation(self, instance):
        data = super().to_representation(instance)

        data["category"] = {
            "id": instance.category.id,
            "key": instance.category.key,
            "label": instance.category.label,
        }

        return data


class ProjectCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectCategory
        fields = "__all__"