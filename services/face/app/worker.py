"""Polls Postgres for pending photos and processes them.

Claiming uses FOR UPDATE SKIP LOCKED, so several workers (threads or
containers) can run against the same database safely.
"""

import logging
import threading
import time

import psycopg

from . import config, faces, imaging, storage

log = logging.getLogger("worker")

CLAIM = """
update photos set status = 'processing', attempts = attempts + 1, processed_at = now()
where id = (
  select id from photos where status = 'pending'
  order by created_at limit 1 for update skip locked
)
returning id, event_id, kind, storage_key, attempts
"""

# A worker that died mid-job leaves rows in 'processing'; hand them back.
REQUEUE_STALE = """
update photos set status = 'pending'
where status = 'processing' and processed_at < now() - interval '15 minutes'
"""


def _key(storage_key: str, name: str) -> str:
    return storage_key.rsplit("/", 1)[0] + "/" + name


def process(conn: psycopg.Connection, photo_id, event_id, kind: str, storage_key: str) -> None:
    data = storage.get(storage_key)
    taken = None
    if kind == "image":
        img, taken = imaging.open_image(data)
    else:
        img = imaging.video_poster(data)

    thumb_key = preview_key = None
    width = height = None
    found: list[faces.Face] = []
    if img is not None:
        width, height = img.size
        thumb_key, preview_key = _key(storage_key, "thumb.webp"), _key(storage_key, "preview.webp")
        storage.put(thumb_key, imaging.webp(img, config.THUMB_SIDE, 78), "image/webp")
        storage.put(preview_key, imaging.webp(img, config.PREVIEW_SIDE, 82), "image/webp")
        found = faces.detect(imaging.to_bgr(imaging.resized(img, config.DETECT_MAX_SIDE)))

    with conn.transaction():
        conn.execute("delete from faces where photo_id = %s", (photo_id,))
        for f in found:
            conn.execute(
                "insert into faces (photo_id, event_id, embedding, bbox, score) values (%s, %s, %s::vector, %s, %s)",
                (photo_id, event_id, str(f.embedding), psycopg.types.json.Jsonb(f.bbox), f.score),
            )
        conn.execute(
            """update photos set status = 'ready', thumb_key = %s, preview_key = %s, width = %s,
               height = %s, taken_at = coalesce(%s, taken_at), face_count = %s, error = null,
               processed_at = now() where id = %s""",
            (thumb_key, preview_key, width, height, taken, len(found), photo_id),
        )


def run_forever(worker_id: int) -> None:
    while True:
        try:
            with psycopg.connect(config.DATABASE_URL, autocommit=True) as conn:
                conn.execute(REQUEUE_STALE)
                while True:
                    row = conn.execute(CLAIM).fetchone()
                    if not row:
                        time.sleep(config.POLL_SECONDS)
                        continue
                    photo_id, event_id, kind, storage_key, attempts = row
                    started = time.time()
                    try:
                        process(conn, photo_id, event_id, kind, storage_key)
                        log.info("worker %d: %s done in %.1fs", worker_id, photo_id, time.time() - started)
                    except Exception as exc:  # one bad file must not stop the queue
                        status = "failed" if attempts >= config.MAX_ATTEMPTS else "pending"
                        conn.execute(
                            "update photos set status = %s, error = %s, processed_at = now() where id = %s",
                            (status, str(exc)[:500], photo_id),
                        )
                        log.exception("worker %d: %s failed (attempt %d)", worker_id, photo_id, attempts)
        except psycopg.OperationalError:
            log.warning("database unavailable, retrying in 5s")
            time.sleep(5)


def start() -> None:
    for i in range(config.WORKERS):
        threading.Thread(target=run_forever, args=(i,), daemon=True, name=f"worker-{i}").start()
