"use client";

import { useEffect, useState } from "react";
import { cx } from "@/components/ui";
import { brand } from "../brand";

const fmt = (b: number) => (b >= 1024 ** 3 ? `${+(b / 1024 ** 3).toFixed(2)} GB` : `${Math.round(b / 1024 ** 2)} MB`);

export function UsageMeter() {
  const [u, setU] = useState<{ used: number; limit: number } | null>(null);
  useEffect(() => {
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then(setU);
  }, []);
  if (!u || !u.limit) return null;
  const pct = Math.min(100, (u.used / u.limit) * 100);
  const high = pct > 90;
  return (
    <div className="w-full animate-fade rounded-xl border border-line bg-surface px-4 py-3 sm:w-72">
      <div className="flex items-baseline justify-between font-mono text-xs">
        <span className="text-fg-2">Storage</span>
        <span>
          <span className="text-fg">{fmt(u.used)}</span>
          <span className="text-fg-3"> / {fmt(u.limit)}</span>
        </span>
      </div>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cx("h-full rounded-full transition-[width] duration-1000 ease-out", high ? "bg-bad" : "bg-fg")}
          style={{ width: `${Math.max(pct, 1.5)}%` }}
        />
      </div>
      {high && (
        <p className="mt-2 text-xs text-fg-2">
          Almost full.{" "}
          <a className="text-fg underline underline-offset-2" href={brand.coreRepo}>
            Self-host
          </a>{" "}
          for no limit.
        </p>
      )}
    </div>
  );
}
