"use client";

import { Check, Lock } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ShowcaseHero } from "@/app-ext/components/showcase-hero";
import { GuestFooter } from "@/app-ext/components/guest-footer";
import type { Showcase } from "@/app-ext/showcase";
import { FadeImg, ThemeToggle } from "../client-ui";
import { api, cx, ErrorText, Logo, Spinner } from "../ui";
import { Lightbox } from "./photo-grid";
import { Masonry, ratioOf } from "./masonry";

/** Locked share link: cover, headline, PIN pad and the host's showcase photos. */
export function PinScreen({
  token,
  name,
  show,
  onUnlocked,
}: {
  token: string;
  name: string;
  show: Showcase | null;
  onUnlocked: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [cardInView, setCardInView] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const onImage = !!show?.cover;
  const photos = show?.photos ?? [];

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCardInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="relative inset-x-0 top-0 z-20 pt-[env(safe-area-inset-top)] lg:absolute">
        <div className={cx("mx-auto flex h-14 max-w-6xl items-center justify-between px-5", onImage && "lg:text-white")}>
          <span className="flex items-center gap-2 text-[13px] font-medium opacity-90">
            <Logo className="size-4" /> Private event
          </span>
          <ThemeToggle className={cx(onImage && "lg:text-white/80 lg:hover:bg-white/10 lg:hover:text-white")} />
        </div>
      </header>

      <ShowcaseHero show={show} name={name} tall>
        <div ref={card}>
          <PinPad token={token} glass={onImage} inputRef={input} onUnlocked={onUnlocked} />
        </div>
      </ShowcaseHero>

      {photos.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-2 py-12 sm:px-5 sm:py-20">
          <div className="mb-6 flex items-end justify-between gap-4 px-3 sm:px-0">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.28em] text-fg-3">A glimpse</p>
              <h2 className="mt-2 font-serif text-[34px] leading-none tracking-[-0.01em] sm:text-5xl">
                Moments <em className="italic text-fg-2">from the day</em>
              </h2>
            </div>
            <p className="flex shrink-0 items-center gap-1.5 text-xs text-fg-3">
              <Lock className="size-3" /> <span className="hidden sm:inline">The rest is behind the PIN</span>
              <span className="sm:hidden">PIN for more</span>
            </p>
          </div>
          <Masonry
            items={photos}
            maxCols={4}
            render={(p, i) => (
              <button
                key={p.id}
                onClick={() => setOpen(i)}
                className="group relative block w-full animate-enter overflow-hidden rounded-xl bg-muted sm:rounded-2xl"
                style={{ aspectRatio: `1 / ${ratioOf(p)}`, animationDelay: `${i * 70}ms` }}
                aria-label="View photo"
              >
                <FadeImg
                  src={p.urls.preview}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </button>
            )}
          />
        </section>
      )}

      <GuestFooter />

      {!cardInView && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              setTimeout(() => input.current?.focus(), 450);
            }}
            className="pointer-events-auto flex h-12 animate-enter items-center gap-2 rounded-full bg-fg px-6 text-sm font-medium text-canvas shadow-[0_16px_40px_-12px_rgb(0_0_0/0.5)] active:scale-[0.97]"
          >
            <Lock className="size-4" /> Enter PIN to see every photo
          </button>
        </div>
      )}

      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} />}
    </div>
  );
}

/** 4 box PIN pad. Submits on the 4th digit, shakes and clears on a wrong PIN. `glass` styles it for the desktop banner. */
function PinPad({
  token,
  glass,
  inputRef,
  onUnlocked,
}: {
  token: string;
  glass: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onUnlocked: () => void;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  const [focused, setFocused] = useState(false);

  // Focus straight away on desktop. On phones the keyboard would cover the cover photo, so wait for a tap.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [inputRef]);

  async function submit(value: string) {
    setState("busy");
    setError("");
    try {
      await api(`/api/share/${token}/unlock`, { method: "POST", body: JSON.stringify({ pin: value }) });
      setState("ok");
      setTimeout(onUnlocked, 500);
    } catch (e) {
      setError((e as Error).message);
      setState("bad");
      setTimeout(() => {
        setPin("");
        setState("idle");
        inputRef.current?.focus();
      }, 420);
    }
  }

  return (
    <div
      className={cx(
        "rounded-2xl border p-5",
        "border-line bg-surface shadow-sm",
        glass && "lg:border-white/15 lg:bg-black/75 lg:shadow-2xl lg:backdrop-blur-2xl",
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cx(
            "grid size-9 shrink-0 place-items-center rounded-xl transition-colors",
            state === "ok" ? "bg-ok text-black" : cx("bg-muted", glass && "lg:bg-white/15"),
          )}
        >
          {state === "ok" ? <Check className="size-4 animate-pop" strokeWidth={3} /> : <Lock className="size-4" />}
        </span>
        <div className="min-w-0 text-left">
          <p className="text-sm font-medium">{state === "ok" ? "Unlocked" : "Enter the PIN"}</p>
          <p className={cx("text-xs text-fg-3", glass && "lg:text-white/60")}>4 digits, from the host</p>
        </div>
      </div>

      <div
        className={cx("relative mt-4 grid grid-cols-4 gap-2.5", state === "bad" && "animate-shake")}
        onClick={() => inputRef.current?.focus()}
      >
        {[0, 1, 2, 3].map((i) => {
          const filled = i < pin.length;
          const active = focused && state === "idle" && i === pin.length;
          return (
            <div
              key={i}
              className={cx(
                "relative grid h-14 place-items-center rounded-xl border font-mono text-2xl transition-all duration-200",
                cx("bg-canvas", glass && "lg:bg-white/[0.04]"),
                state === "bad" && "border-bad text-bad",
                state === "ok" && "border-ok text-ok",
                state !== "bad" &&
                  state !== "ok" &&
                  (active
                    ? cx(
                        "border-accent shadow-[0_0_0_3px_var(--ring)]",
                        glass && "lg:border-white lg:shadow-[0_0_0_3px_rgb(255_255_255/0.2)]",
                      )
                    : filled
                      ? cx("border-fg-3", glass && "lg:border-white/50")
                      : cx("border-line-2", glass && "lg:border-white/30")),
              )}
            >
              {filled && <span className="animate-pop">{pin[i]}</span>}
              {active && <span className={cx("absolute h-6 w-px animate-pulse bg-fg", glass && "lg:bg-white")} />}
            </div>
          );
        })}
        <input
          ref={inputRef}
          value={pin}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 4);
            setPin(v);
            if (v.length === 4 && state === "idle") submit(v);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          disabled={state === "busy" || state === "ok"}
          aria-label="PIN"
          className="absolute inset-0 cursor-default opacity-0"
        />
      </div>

      <div className="mt-3 flex min-h-5 items-center">
        {state === "busy" ? (
          <span className={cx("flex items-center gap-2 text-[13px] text-fg-2", glass && "lg:text-white/70")}>
            <Spinner className="size-3.5" /> Checking
          </span>
        ) : error ? (
          <ErrorText>{error}</ErrorText>
        ) : (
          <span className={cx("text-xs text-fg-3", glass && "lg:text-white/50")}>No app, no sign up.</span>
        )}
      </div>
    </div>
  );
}
