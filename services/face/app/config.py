import os


def _env(name: str, default: str | None = None) -> str:
    value = os.environ.get(name, default)
    if value is None or value == "":
        raise RuntimeError(f"{name} is not set")
    return value


DATABASE_URL = _env("DATABASE_URL")
S3_ENDPOINT = _env("S3_ENDPOINT")
S3_REGION = _env("S3_REGION", "us-east-1")
S3_BUCKET = _env("S3_BUCKET")
S3_ACCESS_KEY_ID = _env("S3_ACCESS_KEY_ID")
S3_SECRET_ACCESS_KEY = _env("S3_SECRET_ACCESS_KEY")
S3_FORCE_PATH_STYLE = os.environ.get("S3_FORCE_PATH_STYLE", "true") == "true"

FACE_SERVICE_TOKEN = os.environ.get("FACE_SERVICE_TOKEN", "")
MODEL_DIR = os.environ.get("MODEL_DIR", os.path.expanduser("~/.insightface"))
MODEL_NAME = os.environ.get("MODEL_NAME", "buffalo_l")
WORKERS = int(os.environ.get("WORKER_CONCURRENCY", "1"))
POLL_SECONDS = float(os.environ.get("POLL_SECONDS", "2"))
MAX_ATTEMPTS = 3

# Faces smaller than this (shorter side, px on the detection image) or less
# confident than MIN_SCORE are skipped: too blurry to match reliably.
MIN_FACE_PX = int(os.environ.get("MIN_FACE_PX", "40"))
MIN_SCORE = float(os.environ.get("MIN_SCORE", "0.6"))
DETECT_MAX_SIDE = 1920
THUMB_SIDE = 480
PREVIEW_SIDE = 1600
