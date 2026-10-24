from django.contrib import admin

# Register your models here.


from django.contrib import admin
from .models import Project, ProjectCategory, ProjectAccess, ProjectMember

admin.site.register(Project)
admin.site.register(ProjectCategory)
admin.site.register(ProjectAccess)
admin.site.register(ProjectMember)