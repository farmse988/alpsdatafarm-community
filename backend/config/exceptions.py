from rest_framework.views import exception_handler
from rest_framework.response import Response


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is None:
        return None

    status_code = response.status_code
    data = response.data

    # DRF liefert oft {"detail": "..."}
    if isinstance(data, dict) and "detail" in data:
        message = str(data["detail"])
    elif isinstance(data, list):
        message = str(data[0]) if data else "An error occurred."
    else:
        message = str(data)

    code_map = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        429: "THROTTLED",
    }

    response.data = {
        "error": {
            "code": code_map.get(status_code, "ERROR"),
            "message": message,
        }
    }
    return response