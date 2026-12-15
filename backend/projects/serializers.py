from rest_framework import serializers
from .models import Project, ProjectCategory

GOVERNANCE_FIELDS = (
    "visibility",
    "linking_mode",
    "is_public",
    "allow_data_merge",
    "data_license",
)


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
            *GOVERNANCE_FIELDS,
            "created_at",
            "is_owner",
        ]
        read_only_fields = ["created_at", "is_owner"]

    def get_is_owner(self, obj):
        request = self.context.get("request")
        return bool(request and obj.owner_id == request.user.id)

    def _is_owner(self):
        request = self.context.get("request")
        instance = getattr(self, "instance", None)
        return bool(
            request
            and instance
            and instance.owner_id == request.user.id
        )

    def validate(self, attrs):
        # Beim Update: Governance-Felder nur Owner
        if self.instance is not None:
            touched = [f for f in GOVERNANCE_FIELDS if f in attrs]
            if touched and not self._is_owner():
                raise serializers.ValidationError(
                    {
                        f: "Only the project owner may change this field."
                        for f in touched
                    }
                )
        return attrs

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
        fields = ("id", "key", "label", "description")