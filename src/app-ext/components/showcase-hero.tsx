"use client";

import type { ReactNode } from "react";
import { FadeImg } from "@/components/client-ui";
import { cx } from "@/components/ui";
import type { Showcase } from "../showcase";

const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : null;

/**
 * Full-bleed cover with the event headline over it. Without a cover it falls back
 * to the grid backdrop. `tall` for the PIN page, shorter once inside.
 */
export function ShowcaseHero({
  show,
  name,
  tall,
  children,
}: {
  show: Showcase | null;
  name: string;
  tall?: boolean;
  children?: ReactNode;
}) {
  const cover = show?.cover;
  const date = fmtDate(show?.eventDate ?? null);
  return (
    <section
      className={cx(
        "relative isolate flex overflow-hidden",
        cover ? (tall ? "min-h-[100svh]" : "min-h-[64svh] sm:min-h-[72svh]") : tall ? "min-h-[100svh]" : "min-h-[40svh]",
        cover && "bg-black text-white",
      )}
    >
      {cover ? (
        <>
          <div className="absolute inset-0 -z-10 animate-kenburns">
            <FadeImg src={cover.urls.preview} className="size-full object-cover" fetchPriority="high" />
          </div>
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/35 to-black/40" />
        </>
      ) : (
        <div className="bg-grid mask-fade pointer-events-none absolute inset-0 -z-10" aria-hidden />
      )}

      <div
        className={cx(
          "mx-auto mt-auto w-full max-w-6xl px-5 pt-28",
          tall ? "pb-[max(2rem,env(safe-area-inset-bottom))] sm:pb-16" : "pb-10 sm:pb-14",
          !cover && tall && "my-auto",
        )}
      >
        <div className="max-w-3xl">
          {date && (
            <p className={cx("animate-enter font-mono text-[11px] uppercase tracking-[0.18em]", cover ? "text-white/70" : "text-fg-3")}>
              {date}
            </p>
          )}
          <h1
            className={cx(
              "mt-3 animate-enter text-balance font-semibold leading-[0.95] tracking-[-0.045em] [animation-delay:80ms]",
              tall ? "text-[46px] sm:text-7xl lg:text-8xl" : "text-[40px] sm:text-6xl",
            )}
          >
            {show?.headline || name}
          </h1>
          {show?.description && (
            <p
              className={cx(
                "mt-4 max-w-xl animate-enter text-pretty text-[15px] leading-relaxed [animation-delay:160ms] sm:text-lg",
                cover ? "text-white/80" : "text-fg-2",
              )}
            >
              {show.description}
            </p>
          )}
        </div>
        {children && <div className="mt-8 animate-enter [animation-delay:240ms]">{children}</div>}
      </div>
    </section>
  );
}

/** Fetches the guest page header for a link (and sub-event once unlocked). Null on any error. */
export async function fetchShowcase(token: string, eventId?: string | null): Promise<Showcase | null> {
  const res = await fetch(`/api/app/share/${token}/showcase${eventId ? `?e=${eventId}` : ""}`);
  return res.ok ? res.json() : null;
}
