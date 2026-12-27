"use client";

import { useRef, useState } from "react";
import { Button, Card } from "./ui";

const CONCURRENCY = 3;

type Progress = { total: number; done: number; duplicates: number; failed: string[]; bytesSent: number; bytesTotal: number };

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

export function Uploader({ eventId, onUploaded }: { eventId: string; onUploaded: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [p, setP] = useState<Progress | null>(null);
  const [dragging, setDragging] = useState(false);
  const running = p !== null && p.done < p.total;

  async function start(list: FileList | File[]) {
    const files = [...list].filter((f) => f.size > 0);
    if (!files.length) return;
    const state: Progress = {
      total: files.length,
      done: 0,
      duplicates: 0,
      failed: [],
      bytesSent: 0,
      bytesTotal: files.reduce((a, f) => a + f.size, 0),
    };
    setP({ ...state });
    const queue = [...files];
    const worker = async () => {
      for (let f = queue.shift(); f; f = queue.shift()) {
        try {
          const r = await uploadOne(eventId, f, (n) => {
            state.bytesSent += n;
            setP({ ...state });
          });
          if (r === "duplicate") state.duplicates++;
        } catch (e) {
          state.failed.push(`${f.name}: ${(e as Error).message}`);
        }
        state.done++;
        setP({ ...state, failed: [...state.failed] });
        if (state.done % 10 === 0) onUploaded();
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    onUploaded();
  }

  const pct = p ? Math.round((p.bytesSent / Math.max(1, p.bytesTotal)) * 100) : 0;

  return (
    <Card>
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
        className={`flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-10 text-center ${dragging ? "border-neutral-900 bg-neutral-50" : "border-neutral-300"}`}
      >
        <p className="font-medium">Drop photos and videos here</p>
        <p className="text-sm text-neutral-500">JPG, HEIC, PNG, WebP, MP4, MOV. Duplicates are skipped.</p>
        <Button variant="secondary" disabled={running} onClick={() => input.current?.click()}>
          Choose files
        </Button>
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
        <div className="mt-4 space-y-2 text-sm">
          <div className="h-2 overflow-hidden rounded bg-neutral-100">
            <div className="h-full bg-neutral-900 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-neutral-600">
            {p.done} of {p.total} files · {pct}%{p.duplicates ? ` · ${p.duplicates} duplicates skipped` : ""}
            {!running && " · done. Keep this tab open only while uploading."}
          </p>
          {p.failed.length > 0 && (
            <details className="text-red-600">
              <summary>{p.failed.length} failed</summary>
              <ul className="mt-1 list-disc pl-5">
                {p.failed.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </Card>
  );
}
