"use client";

import { useEffect, useState } from "react";
import { brand } from "../brand";

const fmt = (b: number) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : `${Math.round(b / 1024 ** 2)} MB`);

export function UsageMeter() {
  const [u, setU] = useState<{ used: number; limit: number } | null>(null);
  useEffect(() => {
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then(setU);
  }, []);
  if (!u || !u.limit) return null;
  const pct = Math.min(100, Math.round((u.used / u.limit) * 100));
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 text-sm">
      <div className="flex justify-between">
        <span className="font-medium">Storage</span>
        <span className="text-neutral-600">
          {fmt(u.used)} of {fmt(u.limit)} free
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded bg-neutral-100">
        <div className={`h-full ${pct > 90 ? "bg-red-500" : "bg-neutral-900"}`} style={{ width: `${pct}%` }} />
      </div>
      {pct > 90 && (
        <p className="mt-2 text-neutral-600">
          Almost full. Need more? <a className="underline" href={brand.coreRepo}>Self-host the open source core</a> with
          no limits.
        </p>
      )}
    </div>
  );
}
