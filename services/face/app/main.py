"""HTTP API (selfie embedding) plus the background photo worker in one process."""

import hmac
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool

from . import config, faces, imaging, worker

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

MAX_SELFIE_BYTES = 15 * 1024 * 1024


@asynccontextmanager
async def lifespan(_: FastAPI):
    await run_in_threadpool(faces.warm_up)  # downloads the model on first start
    worker.start()
    yield


app = FastAPI(title="AllYourEventPhotos face service", lifespan=lifespan, docs_url=None, redoc_url=None)


def _check_token(authorization: str | None) -> None:
    if not config.FACE_SERVICE_TOKEN:
        return
    supplied = (authorization or "").removeprefix("Bearer ")
    if not hmac.compare_digest(supplied, config.FACE_SERVICE_TOKEN):
        raise HTTPException(status_code=401, detail="bad token")


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.post("/embed")
async def embed(file: UploadFile = File(...), authorization: str | None = Header(default=None)) -> dict:
    """Faces in an uploaded image, largest first. The image is never stored."""
    _check_token(authorization)
    data = await file.read(MAX_SELFIE_BYTES + 1)
    if len(data) > MAX_SELFIE_BYTES:
        raise HTTPException(status_code=413, detail="image too large")
    try:
        img, _ = imaging.open_image(data)
    except Exception:
        raise HTTPException(status_code=400, detail="not a readable image")
    bgr = imaging.to_bgr(imaging.resized(img, config.DETECT_MAX_SIDE))
    found = await run_in_threadpool(faces.detect, bgr)
    return {"faces": [{"embedding": f.embedding, "bbox": f.bbox, "score": f.score} for f in found]}
