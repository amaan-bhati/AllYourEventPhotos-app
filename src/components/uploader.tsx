"use client";

import { CheckCircle2, ChevronDown, CloudUpload } from "lucide-react";
import { useRef, useState } from "react";
import { cx } from "./ui";

const CONCURRENCY = 3;

type Progress = {
  total: number;
  done: number;
  duplicates: number;
  failed: string[];
  bytesSent: number;
  bytesTotal: number;
  startedAt: number;
  now: number;
};

/** One file per request, streamed to the server; XHR for upload progress. */
function uploadOne(eventId: string, file: File, onBytes: (n: number) => void): Promise<"ok" | "duplicate"> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/events/${eventId}/photos?name=${encodeURIComponent(file.name)}`);
    let last = 0;
    xhr.upload.onprogress = (e) => {
      onBytes(e.loaded - last);
      last = e.loaded;
    };
    xhr.onload = () => {
      onBytes(file.size - last);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText).duplicate ? "duplicate" : "ok");
      } else {
        reject(new Error(JSON.parse(xhr.responseText || "{}").error ?? `HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(file);
  });
}

const size = (b: number) =>
  b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : b >= 1024 ** 2 ? `${(b / 1024 ** 2).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`;

const eta = (s: number) => (s < 60 ? `${Math.ceil(s)}s` : s < 3600 ? `${Math.ceil(s / 60)}m` : `${(s / 3600).toFixed(1)}h`);

export function Uploader({ eventId, onUploaded }: { eventId: string; onUploaded: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [p, setP] = useState<Progress | null>(null);
  const [dragging, setDragging] = useState(false);
  const running = p !== null && p.done < p.total;

  async function start(list: FileList | File[]) {
    const files = [...list].filter((f) => f.size > 0);
    if (!files.length) return;
    const t0 = Date.now();
    const state: Progress = {
      total: files.length,
      done: 0,
      duplicates: 0,
      failed: [],
      bytesSent: 0,
      bytesTotal: files.reduce((a, f) => a + f.size, 0),
      startedAt: t0,
      now: t0,
    };
    setP({ ...state });
    const queue = [...files];
    const worker = async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        try {
          const r = await uploadOne(eventId, f, (n) => {
            state.bytesSent += n;
            state.now = Date.now();
            setP({ ...state });
          });
          if (r === "duplicate") state.duplicates++;
        } catch (e) {
          state.failed.push(`${f.name}: ${(e as Error).message}`);
        }
        state.done++;
        state.now = Date.now();
        setP({ ...state, failed: [...state.failed] });
        if (state.done % 10 === 0) onUploaded();
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    onUploaded();
  }

  const pct = p ? (p.bytesSent / Math.max(1, p.bytesTotal)) * 100 : 0;
  const secs = p ? Math.max(0.001, (p.now - p.startedAt) / 1000) : 0;
  const speed = p ? p.bytesSent / secs : 0;
  const left = p && speed > 0 ? (p.bytesTotal - p.bytesSent) / speed : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!running) start(e.dataTransfer.files);
        }}
        onClick={() => !running && input.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !running && input.current?.click()}
        className={cx(
          "focus-ring group relative m-2 flex cursor-pointer flex-col items-center rounded-lg border border-dashed px-4 py-10 text-center transition-all duration-200",
          dragging ? "scale-[0.99] border-accent bg-accent/[0.06]" : "border-line-2 hover:border-fg-3 hover:bg-muted/40",
          running && "pointer-events-none opacity-60",
        )}
      >
        <div
          className={cx(
            "grid size-11 place-items-center rounded-full border border-line-2 bg-canvas transition-transform duration-300",
            dragging ? "-translate-y-1 scale-110 text-accent" : "group-hover:-translate-y-0.5",
          )}
        >
          <CloudUpload className="size-5" />
        </div>
        <p className="mt-4 text-[15px] font-medium">{dragging ? "Drop to upload" : "Drop photos and videos"}</p>
        <p className="mt-1 text-[13px] text-fg-2">
          or <span className="text-fg underline underline-offset-4">browse files</span>. Duplicates are skipped.
        </p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-fg-3">JPG · HEIC · PNG · WebP · MP4 · MOV</p>
        <input
          ref={input}
          type="file"
          multiple
          accept="image/*,video/*,.heic,.heif"
          className="hidden"
          onChange={(e) => e.target.files && start(e.target.files)}
        />
      </div>

      {p && (
        <div className="animate-fade border-t border-line px-5 py-4">
          <div className="flex items-center justify-between gap-4 text-[13px]">
            <span className="flex items-center gap-2 font-medium">
              {running ? (
                <>Uploading {p.total.toLocaleString()} files</>
              ) : (
                <>
                  <CheckCircle2 className="size-4 text-ok" /> Upload complete
                </>
              )}
            </span>
            <span className="font-mono text-xs text-fg-2">{Math.floor(pct)}%</span>
          </div>
          <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cx("h-full rounded-full transition-[width] duration-300 ease-out", running ? "bg-accent" : "bg-ok")}
              style={{ width: `${pct}%` }}
            />
            {running && (
              <div className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.35),transparent)] bg-[length:50%_100%] bg-no-repeat" />
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-fg-3">
            <span>
              <span className="text-fg-2">{p.done.toLocaleString()}</span> / {p.total.toLocaleString()} files
            </span>
            <span>
              {size(p.bytesSent)} / {size(p.bytesTotal)}
            </span>
            {running && speed > 0 && <span>{size(speed)}/s</span>}
            {running && left > 0 && <span>~{eta(left)} left</span>}
            {p.duplicates > 0 && <span>{p.duplicates} duplicates skipped</span>}
          </div>
          {running && <p className="mt-2 text-xs text-fg-3">Keep this tab open until it finishes.</p>}
          {p.failed.length > 0 && (
            <details className="group mt-3 rounded-lg border border-bad/25 bg-bad/[0.06] px-3 py-2 text-xs text-bad">
              <summary className="flex cursor-pointer list-none items-center justify-between">
                {p.failed.length} failed
                <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-2 space-y-1 font-mono text-[11px]">
                {p.failed.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
