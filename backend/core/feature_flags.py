from django.conf import settings

def feature_enabled(feature: str) -> bool:
    """Open-core build: all features are enabled."""
    return True