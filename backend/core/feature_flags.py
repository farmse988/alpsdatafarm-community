from django.conf import settings

FEATURES = {
    "self_hosted": {
        "projects": True,
        "project_create": True,
        "api_access": True,
        "billing": False,
    },

    "saas": {
        "projects": True,
        "project_create": True,
        "api_access": True,
        "billing": True,
    }
}


from django.conf import settings

def feature_enabled(feature: str) -> bool:
    if settings.APP_MODE == "self_hosted":
        return True

    if settings.APP_MODE == "saas":
        return True  # später einschränken

    return False