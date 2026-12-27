"""Face detection and embedding with InsightFace (SCRFD detector + ArcFace)."""

import threading
from dataclasses import dataclass

import numpy as np
from insightface.app import FaceAnalysis

from . import config

_model: FaceAnalysis | None = None
_lock = threading.Lock()


@dataclass
class Face:
    embedding: list[float]  # 512 floats, L2-normalised
    bbox: list[float]  # x1, y1, x2, y2 as fractions of width/height
    score: float


def _load() -> FaceAnalysis:
    global _model
    if _model is None:
        model = FaceAnalysis(
            name=config.MODEL_NAME,
            root=config.MODEL_DIR,
            allowed_modules=["detection", "recognition"],
            providers=["CPUExecutionProvider"],
        )
        model.prepare(ctx_id=-1, det_size=(640, 640))
        _model = model
    return _model


def warm_up() -> None:
    with _lock:
        _load()


def detect(bgr: np.ndarray) -> list[Face]:
    """All usable faces in a BGR image, largest first."""
    h, w = bgr.shape[:2]
    with _lock:
        found = _load().get(bgr)
    faces: list[Face] = []
    for f in found:
        x1, y1, x2, y2 = (float(v) for v in f.bbox)
        if min(x2 - x1, y2 - y1) < config.MIN_FACE_PX or float(f.det_score) < config.MIN_SCORE:
            continue
        faces.append(
            Face(
                embedding=[float(v) for v in f.normed_embedding],
                bbox=[max(0.0, x1 / w), max(0.0, y1 / h), min(1.0, x2 / w), min(1.0, y2 / h)],
                score=float(f.det_score),
            )
        )
    faces.sort(key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]), reverse=True)
    return faces
