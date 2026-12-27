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
 * Event header on a plain page: the cover at the top, whole and never cropped
 * (edge to edge on phones, a rounded frame on wider screens), then the date,
 * headline, description and children centered below. `tall` for the PIN page.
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
    <section className="relative">
      {cover && (
        <div className="mx-auto w-full max-w-6xl sm:px-5 sm:pt-4">
          <FadeImg
            src={cover.urls.preview}
            fetchPriority="high"
            className={cx(
              "mx-auto block w-full bg-muted object-contain sm:w-auto sm:max-w-full sm:rounded-2xl sm:border sm:border-line",
              tall ? "max-h-[64svh] sm:max-h-[58svh]" : "max-h-[56svh] sm:max-h-[48svh]",
            )}
            style={{ aspectRatio: String(aspectOf(cover)) } as CSSProperties}
          />
        </div>
      )}

      <div className={cx("mx-auto w-full max-w-3xl px-6 text-center", cover ? "pt-9 pb-4 sm:pt-12" : "pt-16 pb-6 sm:pt-24")}>
        {date && (
          <p className="flex animate-enter items-center justify-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.28em] text-fg-3">
            <span className="h-px w-6 bg-current opacity-50" />
            {date}
            <span className="h-px w-6 bg-current opacity-50" />
          </p>
        )}
        <Headline
          text={show?.headline || name}
          className={cx(
            "mt-4 animate-enter [animation-delay:80ms]",
            tall ? "text-[52px] sm:text-7xl lg:text-[88px]" : "text-[46px] sm:text-6xl lg:text-[76px]",
          )}
        />
        {show?.description && (
          <p className="mx-auto mt-5 max-w-xl animate-enter text-pretty text-[15px] font-light leading-relaxed text-fg-2 [animation-delay:160ms] sm:text-lg">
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
