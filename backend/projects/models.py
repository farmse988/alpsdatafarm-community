from django.db import models
from django.conf import settings


class ProjectCategory(models.Model):
    key = models.CharField(max_length=50, unique=True)
    label = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.label


class Visibility(models.TextChoices):
    PRIVATE = "private"
    INTERNAL = "internal"
    PUBLIC = "public"


class LinkingMode(models.TextChoices):
    ISOLATED = "isolated"
    CAN_LINK = "can_link"
    AUTO_LINK = "auto_link"


class DataLicense(models.TextChoices):
    CC_BY = "cc_by", "Creative Commons BY"
    CC_BY_SA = "cc_by_sa", "Creative Commons BY-SA"
    CC0 = "cc0", "Public Domain (CC0)"
    ODC_BY = "odc_by", "Open Data Commons BY"
    ODC_ODbL = "odc_odbl", "Open Database License"
    PROPRIETARY = "proprietary", "Proprietary"


class Project(models.Model):
    name = models.CharField(max_length=255)
    category = models.ForeignKey(ProjectCategory, on_delete=models.PROTECT)

   
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="projects"
    )

    config = models.JSONField(default=dict)

    visibility = models.CharField(
        max_length=20,
        choices=Visibility.choices,
        default=Visibility.PRIVATE
    )

    linking_mode = models.CharField(
        max_length=20,
        choices=LinkingMode.choices,
        default=LinkingMode.ISOLATED
    )

    is_public = models.BooleanField(default=False)
    allow_data_merge = models.BooleanField(default=True)

    data_license = models.CharField(
        max_length=30,
        choices=DataLicense.choices,
        default=DataLicense.PROPRIETARY
    )


    created_at = models.DateTimeField(auto_now_add=True)





class ProjectAccess(models.Model):
    ACCESS_CHOICES = [
        ("read", "Read"),
        ("write", "Write"),
        ("admin", "Admin"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="project_access"
    )

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="access_list"
    )

    access_rights = models.CharField(
        max_length=10,
        choices=ACCESS_CHOICES,
        default="read"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "project")



class ProjectMember(models.Model):
    ROLE_CHOICES = [
        ("viewer", "Viewer"),
        ("editor", "Editor"),
    ]

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="members"
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="viewer"
    )

    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("project", "user")




