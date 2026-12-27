"""Decoding (incl. HEIC), orientation, previews and video posters."""

import io
import subprocess
import tempfile
from datetime import datetime

import cv2
import numpy as np
from PIL import ExifTags, Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()

DATE_TAGS = (36867, 306)  # DateTimeOriginal, DateTime


def open_image(data: bytes) -> tuple[Image.Image, datetime | None]:
    """RGB image with EXIF orientation applied, plus the capture time if known."""
    img = Image.open(io.BytesIO(data))
    taken = None
    try:
        exif = img.getexif()
        merged = {**exif, **exif.get_ifd(ExifTags.IFD.Exif)}
        for tag in DATE_TAGS:
            if merged.get(tag):
                taken = datetime.strptime(str(merged[tag])[:19], "%Y:%m:%d %H:%M:%S")
                break
    except Exception:
        pass
    img = ImageOps.exif_transpose(img).convert("RGB")
    return img, taken


def resized(img: Image.Image, max_side: int) -> Image.Image:
    copy = img.copy()
    copy.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
    return copy


def webp(img: Image.Image, max_side: int, quality: int) -> bytes:
    buf = io.BytesIO()
    resized(img, max_side).save(buf, "WEBP", quality=quality, method=4)
    return buf.getvalue()


def to_bgr(img: Image.Image) -> np.ndarray:
    return cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)


def video_poster(data: bytes) -> Image.Image | None:
    """A frame ~1s in, via ffmpeg. None if ffmpeg is missing or the video is unreadable."""
    with tempfile.NamedTemporaryFile(suffix=".video") as src, tempfile.NamedTemporaryFile(suffix=".jpg") as out:
        src.write(data)
        src.flush()
        for seek in ("1", "0"):
            try:
                subprocess.run(
                    ["ffmpeg", "-y", "-loglevel", "error", "-ss", seek, "-i", src.name, "-frames:v", "1", out.name],
                    check=True,
                    timeout=120,
                )
                return Image.open(out.name).convert("RGB")
            except (subprocess.SubprocessError, FileNotFoundError, OSError):
                continue
    return None
