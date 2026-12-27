"use client";

import { Camera, Download, ImageUp, ScanFace, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, cx, ErrorText } from "../ui";
import { PhotoGrid } from "./photo-grid";
import { downloadZip, type GuestPhoto } from "./types";

/** Selfie search. The selfie is sent once for matching and never stored. */
export function FindMe({ token, eventName }: { token: string; eventName: string }) {
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<GuestPhoto[] | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  async function search(file?: File) {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("selfie", file);
    try {
      const res = await fetch(`/api/share/${token}/search`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Search failed");
      setResults(data.photos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (camera.current) camera.current.value = "";
      if (library.current) library.current.value = "";
    }
  }

  const zipName = `${eventName} - my photos`;

  return (
    <div className="space-y-10">
      <section className="mx-auto max-w-md animate-enter text-center">
        <Viewfinder preview={preview} scanning={busy} found={!!results?.length && !busy} />
        <h2 className="mt-8 text-2xl font-semibold tracking-tight">
          {busy ? "Looking for you" : results ? "Try another photo" : "Find the photos you are in"}
        </h2>
        <p className="mt-2 text-[15px] text-fg-2">
          {busy ? "Checking every face in the event. This takes a few seconds." : "Take a selfie or pick a clear photo of your face."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button size="lg" loading={busy} onClick={() => camera.current?.click()}>
            {!busy && <Camera className="size-4" />} Take a selfie
          </Button>
          <Button size="lg" variant="secondary" disabled={busy} onClick={() => library.current?.click()}>
            <ImageUp className="size-4" /> Upload a photo
          </Button>
        </div>
        <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-fg-3">
          <ShieldCheck className="size-3.5" /> Used once to match. Never stored.
        </p>
        <input ref={camera} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => search(e.target.files?.[0])} />
        <input ref={library} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={(e) => search(e.target.files?.[0])} />
        <div className="mt-4 flex justify-center">
          <ErrorText>{error}</ErrorText>
        </div>
      </section>

      {results && !busy && (
        <section className="animate-enter space-y-4">
          {results.length ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-fg-3">Matches</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight">
                    Found you in {results.length} {results.length === 1 ? "photo" : "photos"}
                  </p>
                </div>
                <Button onClick={() => downloadZip(results, zipName)}>
                  <Download className="size-4" /> Download all
                </Button>
              </div>
              <PhotoGrid photos={results} zipName={zipName} />
            </>
          ) : (
            <div className="mx-auto max-w-md rounded-xl border border-line bg-surface p-6 text-center">
              <p className="font-medium">No matches yet</p>
              <ul className="mt-3 space-y-1.5 text-sm text-fg-2">
                <li>Face the camera in good light</li>
                <li>Take off sunglasses or a mask</li>
                <li>Photos may still be processing. Try again in a few minutes</li>
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/** Camera viewfinder: shows the selfie, a scan line while searching, a green frame when found. */
function Viewfinder({ preview, scanning, found }: { preview: string | null; scanning: boolean; found: boolean }) {
  return (
    <div className="relative mx-auto size-44">
      <div
        className={cx(
          "absolute inset-3 overflow-hidden rounded-[28px] border bg-surface transition-all duration-500",
          found ? "border-ok/50" : "border-line",
          scanning && "scale-[1.03]",
        )}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="size-full animate-fade object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />
        ) : (
          <div className="grid size-full place-items-center text-fg-3">
            <ScanFace className="size-12" strokeWidth={1.25} />
          </div>
        )}
        {scanning && (
          <div className="absolute inset-0 animate-fade bg-accent/10">
            <div className="absolute inset-x-0 top-0 h-1/2 animate-scan bg-gradient-to-b from-transparent to-accent/40">
              <div className="absolute inset-x-0 bottom-0 h-px bg-accent shadow-[0_0_16px_var(--accent)]" />
            </div>
          </div>
        )}
      </div>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        className={cx(
          "absolute inset-0 transition-all duration-500",
          found ? "text-ok" : scanning ? "animate-pulse text-accent" : "text-fg-2",
        )}
        aria-hidden
      >
        <path d="M2 22V10a8 8 0 0 1 8-8h12M78 2h12a8 8 0 0 1 8 8v12M98 78v12a8 8 0 0 1-8 8H78M22 98H10a8 8 0 0 1-8-8V78" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
