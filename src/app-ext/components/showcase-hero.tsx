"use client";

import type { CSSProperties, ReactNode } from "react";
import { FadeImg } from "@/components/client-ui";
import { cx } from "@/components/ui";
import type { Showcase, ShowcasePhoto } from "../showcase";

const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : null;

/** Width / height of a photo; 4:3 until dimensions are known. */
export const aspectOf = (p: Pick<ShowcasePhoto, "width" | "height">) => (p.width && p.height ? p.width / p.height : 4 / 3);

/**
 * Event cover shown whole, never cropped: the photo keeps its own proportions and
 * fits the screen, while a blurred copy of it fills the space around. Without a
 * cover it falls back to the grid backdrop. `tall` for the PIN page.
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
    <section className={cx("relative isolate overflow-hidden", cover && "bg-black text-white")}>
      {cover ? (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <div className="absolute inset-0 animate-kenburns">
            <FadeImg src={cover.urls.thumb} className="size-full scale-125 object-cover opacity-55 blur-[90px] saturate-150" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/60 to-black/90" />
        </div>
      ) : (
        <div className="bg-grid mask-fade pointer-events-none absolute inset-0 -z-10" aria-hidden />
      )}

      <div
        className={cx(
          "mx-auto grid w-full max-w-6xl items-center gap-8 px-5 pt-20 sm:pt-24",
          tall ? "min-h-[100svh] pb-[max(2rem,env(safe-area-inset-bottom))] sm:pb-16" : "pb-10 sm:pb-14",
          !tall && !cover && "min-h-[36svh] items-end",
          cover && "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14",
        )}
      >
        {cover && <CoverImage photo={cover} tall={tall} />}

        <div className={cx("min-w-0", !cover && "max-w-3xl")}>
          {date && (
            <p className={cx("animate-enter font-mono text-[11px] uppercase tracking-[0.18em]", cover ? "text-white/65" : "text-fg-3")}>
              {date}
            </p>
          )}
          <h1
            className={cx(
              "mt-3 animate-enter text-balance font-semibold leading-[0.95] tracking-[-0.045em] [animation-delay:80ms]",
              tall ? "text-[44px] sm:text-6xl lg:text-7xl" : "text-[38px] sm:text-5xl lg:text-6xl",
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
          {children && <div className="mt-8 animate-enter [animation-delay:240ms]">{children}</div>}
        </div>
      </div>
    </section>
  );
}

/** The cover at its original aspect ratio, as large as the screen allows. */
function CoverImage({ photo, tall }: { photo: ShowcasePhoto; tall?: boolean }) {
  const r = aspectOf(photo);
  return (
    <div
      className={cx(
        "mx-auto w-full animate-pop",
        // Width is capped so the height never exceeds the given share of the screen.
        tall
          ? "max-w-[min(100%,calc(58svh*var(--r)))] lg:max-w-[min(100%,calc(80svh*var(--r)))]"
          : "max-w-[min(100%,calc(50svh*var(--r)))] lg:max-w-[min(100%,calc(64svh*var(--r)))]",
      )}
      style={{ "--r": r, aspectRatio: String(r) } as CSSProperties}
    >
      <FadeImg
        src={photo.urls.preview}
        fetchPriority="high"
        className="size-full rounded-2xl object-contain shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10"
      />
    </div>
  );
}

/** Fetches the guest page header for a link (and sub-event once unlocked). Null on any error. */
export async function fetchShowcase(token: string, eventId?: string | null): Promise<Showcase | null> {
  const res = await fetch(`/api/app/share/${token}/showcase${eventId ? `?e=${eventId}` : ""}`);
  return res.ok ? res.json() : null;
}
