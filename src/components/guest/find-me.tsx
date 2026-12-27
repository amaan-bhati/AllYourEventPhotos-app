"use client";

import { useRef, useState } from "react";
import { Button, ErrorText } from "../ui";
import { PhotoGrid } from "./photo-grid";
import { downloadZip, type GuestPhoto } from "./types";

/** Selfie search. The selfie is sent once for matching and never stored. */
export function FindMe({ token, eventName }: { token: string; eventName: string }) {
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<GuestPhoto[] | null>(null);

  async function search(file?: File) {
    if (!file) return;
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

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-neutral-200 bg-white p-5">
        <h2 className="font-medium">Find the photos you are in</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Take a selfie or pick a clear photo of your face. It is used once to match and is not saved.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={busy} onClick={() => camera.current?.click()}>
            {busy ? "Searching" : "Take a selfie"}
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => library.current?.click()}>
            Upload a photo
          </Button>
        </div>
        <input ref={camera} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => search(e.target.files?.[0])} />
        <input ref={library} type="file" accept="image/*,.heic,.heif" className="hidden" onChange={(e) => search(e.target.files?.[0])} />
        <div className="mt-3">
          <ErrorText>{error}</ErrorText>
        </div>
      </div>

      {results && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">
              {results.length
                ? `Found you in ${results.length} ${results.length === 1 ? "photo" : "photos"}`
                : "No matches. Try a brighter, front-facing selfie without sunglasses."}
            </p>
            {results.length > 0 && (
              <Button onClick={() => downloadZip(results, `${eventName} - my photos`)}>Download all</Button>
            )}
          </div>
          {results.length > 0 && <PhotoGrid photos={results} zipName={`${eventName} - my photos`} />}
        </div>
      )}
    </div>
  );
}
