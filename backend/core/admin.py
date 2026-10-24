from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User, UserProfile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    model = User

    list_display = ("username", "email", "is_staff", "created_at")

    readonly_fields = ("created_at",)

    fieldsets = BaseUserAdmin.fieldsets + (
        ("Custom Fields", {"fields": ("created_at",)}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "email",
                    "password1",
                    "password2",
                    "is_staff",
                    "is_superuser",
                ),
            },
        ),
    )


admin.site.register(UserProfile)