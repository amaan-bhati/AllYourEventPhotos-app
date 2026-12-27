"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { FadeImg } from "@/components/client-ui";
import { cx } from "@/components/ui";
import type { Showcase, ShowcasePhoto } from "../showcase";

const fmtDate = (d: string | null) =>
  d ? new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : null;

/** Width / height of a photo; 4:3 until dimensions are known. */
export const aspectOf = (p: Pick<ShowcasePhoto, "width" | "height">) => (p.width && p.height ? p.width / p.height : 4 / 3);

/** Headline in the display serif, with any "&" set in italic. */
export function Headline({ text, className }: { text: string; className?: string }) {
  const parts = text.split("&");
  return (
    <h1 className={cx("text-balance font-serif font-normal leading-[0.92] tracking-[-0.02em]", className)}>
      {parts.map((p, i) => (
        <Fragment key={i}>
          {i > 0 && <em className="px-[0.06em] italic opacity-80">&amp;</em>}
          {p}
        </Fragment>
      ))}
    </h1>
  );
}

/**
 * Event banner, Notion style: the cover runs edge to edge at the top of the page.
 * Phones: the photo whole at full width on a plain page, title and children below.
 * Desktop: the photo fills the banner, dimmed, with title and children centered on it.
 * The photo is never cropped. `tall` for the PIN page.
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
  const r = cover ? aspectOf(cover) : 1;

  return (
    <section
      className={cx(
        "relative isolate",
        cover && "lg:flex lg:items-center lg:justify-center lg:overflow-hidden lg:bg-black lg:text-white",
        cover && (tall ? "lg:min-h-[100svh]" : "lg:min-h-[78svh]"),
      )}
    >
      {cover && (
        <>
          {/* Phones: the photo itself, full width, at its own proportions. */}
          <FadeImg
            src={cover.urls.preview}
            fetchPriority="high"
            className="block max-h-[72svh] w-full bg-muted object-contain lg:hidden"
            style={{ aspectRatio: String(r) } as CSSProperties}
          />
          {/* Desktop: the banner. Blurred fill, the whole photo, then dim, vignette and grain. */}
          <div className="absolute inset-0 -z-10 hidden lg:block" aria-hidden>
            <FadeImg src={cover.urls.thumb} className="size-full scale-110 object-cover opacity-70 blur-3xl" />
            <div className="absolute inset-0 animate-kenburns">
              <FadeImg src={cover.urls.preview} className="size-full object-contain" />
            </div>
            <div className="absolute inset-0 bg-black/50" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(0_0_0/0.55)_100%)]" />
            <div className="grain absolute inset-0" />
          </div>
        </>
      )}

      <div className={cx("mx-auto w-full max-w-3xl px-6 text-center", cover ? "pt-9 pb-4 lg:py-28" : "pt-28 pb-6 sm:pt-36")}>
        {date && (
          <p
            className={cx(
              "flex animate-enter items-center justify-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.28em] text-fg-3",
              cover && "lg:text-white/70",
            )}
          >
            <span className="h-px w-6 bg-current opacity-50" />
            {date}
            <span className="h-px w-6 bg-current opacity-50" />
          </p>
        )}
        <Headline
          text={show?.headline || name}
          className={cx(
            "mt-4 animate-enter [animation-delay:80ms]",
            tall ? "text-[52px] sm:text-7xl lg:text-[104px]" : "text-[46px] sm:text-6xl lg:text-[88px]",
          )}
        />
        {show?.description && (
          <p
            className={cx(
              "mx-auto mt-5 max-w-xl animate-enter text-pretty text-[15px] font-light leading-relaxed text-fg-2 [animation-delay:160ms] sm:text-lg",
              cover && "lg:text-white/80",
            )}
          >
            {show.description}
          </p>
        )}
        {children && <div className="mx-auto mt-9 max-w-sm animate-enter text-left [animation-delay:240ms]">{children}</div>}
      </div>
    </section>
  );
}

/** Fetches the guest page header for a link (and sub-event once unlocked). Null on any error. */
export async function fetchShowcase(token: string, eventId?: string | null): Promise<Showcase | null> {
  const res = await fetch(`/api/app/share/${token}/showcase${eventId ? `?e=${eventId}` : ""}`);
  return res.ok ? res.json() : null;
}
