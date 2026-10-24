from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse, HttpResponse
from rest_framework.routers import DefaultRouter
from rest_framework.decorators import api_view
from rest_framework.response import Response

from projects.views import ProjectViewSet, ProjectCategoryViewSet
from geo.views import SiteViewSet, FarmingSystemViewSet



# ---------------------------------------------------------------------------
# /api  Landing (HTML + JSON)
# ---------------------------------------------------------------------------

def api_index(request):
    accept = request.headers.get("Accept", "")

    if "application/json" in accept or request.GET.get("format") == "json":
        return JsonResponse(
            {
                "name": "AlpsDataFarm API",
                "version": "v1",
                "status": "ok",
                "root": "/api/v1/",
                "message": "Welcome to the AlpsDataFarm research data API.",
            },
            json_dumps_params={"indent": 2},
        )

    html = """
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>AlpsDataFarm API</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #000;
      color: #e5e5e5;
      font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      background-image:
        radial-gradient(ellipse at top, rgba(34,197,94,0.08), transparent 55%);
    }
    .card {
      width: 100%;
      max-width: 420px;
      margin: 1.5rem;
      padding: 2rem;
      border: 1px solid #262626;
      border-radius: 1rem;
      background: #0a0a0a;
      box-shadow: 0 0 60px rgba(34,197,94,0.06);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.7rem;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: #4ade80;
      margin-bottom: 1rem;
    }
    .dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #4ade80;
      box-shadow: 0 0 8px #4ade80;
    }
    h1 { font-size: 1.5rem; font-weight: 700; color: #fff; }
    p { margin-top: 0.5rem; font-size: 0.875rem; color: #737373; line-height: 1.5; }
    a {
      display: inline-block;
      margin-top: 1.5rem;
      padding: 0.75rem 1.25rem;
      border-radius: 0.75rem;
      background: #4ade80;
      color: #000;
      font-size: 0.875rem;
      font-weight: 600;
      text-decoration: none;
    }
    a:hover { background: #86efac; }
    .meta {
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid #1a1a1a;
      font-size: 0.75rem;
      color: #525252;
    }
    code {
      color: #a3a3a3;
      background: #171717;
      padding: 0.15rem 0.4rem;
      border-radius: 0.25rem;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge"><span class="dot"></span> API online</div>
    <h1>AlpsDataFarm API</h1>
    <p>
      Self-hosted research data infrastructure for soil sampling,
      lab analytics and geospatial workflows.
    </p>
    <a href="/api/v1/">Open API root →</a>
    <div class="meta">
      Version <code>v1</code> · Entry point <code>/api/v1/</code>
    </div>
  </div>
</body>
</html>
"""
    return HttpResponse(html, content_type="text/html; charset=utf-8")


def api_404_view(request, exception=None):
    return JsonResponse(
        {
            "error": {
                "code": "NOT_FOUND",
                "message": "This API endpoint does not exist.",
                "path": request.path,
                "hint": "See GET /api/v1/ for available resources.",
            }
        },
        status=404,
    )


# ---------------------------------------------------------------------------
# Router
# ---------------------------------------------------------------------------

router = DefaultRouter()

router.register(r"projects", ProjectViewSet, basename="project")
router.register(r"project-categories", ProjectCategoryViewSet, basename="project-category")
router.register(r"sites", SiteViewSet, basename="site")
router.register(r"farming-systems", FarmingSystemViewSet)



@api_view(["GET"])
def api_root(request):
    return Response({
        "auth": {
            "module": "core",
            "description": "Authentication and user session endpoints.",
            "endpoints": {
                "login": request.build_absolute_uri("/api/v1/auth/login/"),
                "refresh": request.build_absolute_uri("/api/v1/auth/refresh/"),
                "me": request.build_absolute_uri("/api/v1/auth/me/"),
            },
        },

        "projects": {
            "module": "projects",
            "description": "Projects and project categories.",
            "endpoints": {
                "projects": request.build_absolute_uri("/api/v1/projects/"),
                "categories": request.build_absolute_uri(
                    "/api/v1/project-categories/"
                ),
            },
        },

        "geo": {
            "module": "geo",
            "description": "Sites and farming systems.",
            "endpoints": {
                "sites": request.build_absolute_uri("/api/v1/sites/"),
                "farming-systems": request.build_absolute_uri(
                    "/api/v1/farming-systems/"
                ),
            },
        },

        "sampling": {
            "module": "sampling",
            "description": "Soil sampling, sample types, depths and sample images.",
            "endpoints": {
                "depths": request.build_absolute_uri(
                    "/api/v1/sampling/depths/"
                ),
                "sample-types": request.build_absolute_uri(
                    "/api/v1/sampling/sample-types/"
                ),
                "samples": request.build_absolute_uri(
                    "/api/v1/sampling/samples/"
                ),
                "sample-images": request.build_absolute_uri(
                    "/api/v1/sampling/sample-images/"
                ),
            },
        },

        "lab": {
      "module": "lab",
      "description": "Laboratory devices, analysis types and laboratory analyses.",
      "endpoints": {
          "devices": request.build_absolute_uri("/api/v1/lab/devices/"),
          "types": request.build_absolute_uri("/api/v1/lab/types/"),
          "analyses": request.build_absolute_uri("/api/v1/lab/analyses/"),
      },
},

        "analytics": {
            "module": "analytics_core",
            "description": (
                "Data analytics, project-scoped export and reproducible snapshots."
            ),
            "endpoints": {
                "export": request.build_absolute_uri(
                    "/api/v1/analytics/export/"
                ),
                "summary": request.build_absolute_uri(
                    "/api/v1/analytics/summary/"
                ),
                "snapshots": request.build_absolute_uri(
                    "/api/v1/analytics/snapshots/"
                ),
                "snapshot_verify": request.build_absolute_uri(
                     "/api/v1/analytics/snapshots/{uuid}/verify/"
                ),
            },
        },
    })


urlpatterns = [
    path("admin/", admin.site.urls),

   
    path("api", api_index),
    path("api/", api_index),

    path("api/v1/", api_root),
    path("api/v1/", include(router.urls)),
    path("api/v1/projects/", include("projects.urls")),
    path("api/v1/sampling/", include("sampling.urls")),
    path("api/v1/lab/", include("lab.urls")),
    path("api/v1/geo/", include("geo.urls")),
    path("api/v1/analytics/", include("analytics_core.urls")),
    path("api/v1/users/", include("users.urls")),
    path("api/v1/auth/", include("core.urls")),
]

handler404 = "config.urls.api_404_view"