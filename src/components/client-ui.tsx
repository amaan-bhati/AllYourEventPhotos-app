"use client";

import { Check, Copy, Moon, Sun } from "lucide-react";
import { useState, type ImgHTMLAttributes } from "react";
import { cx } from "./ui";

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }}
      className={cx(
        "focus-ring relative grid size-8 shrink-0 place-items-center rounded-md text-fg-2 transition-colors hover:bg-muted hover:text-fg",
        className,
      )}
    >
      <Copy className={cx("size-3.5 transition-all duration-200", copied && "scale-50 opacity-0")} />
      <Check className={cx("absolute size-3.5 text-ok transition-all duration-200", !copied && "scale-50 opacity-0")} />
    </button>
  );
}

/** img that blurs in once loaded. No state per image, so long grids stay fast. */
export function FadeImg({ className, alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt}
      data-fade=""
      decoding="async"
      onLoad={(e) => {
        e.currentTarget.dataset.loaded = "";
        props.onLoad?.(e);
      }}
      className={className}
    />
  );
}

/** Light/dark switch. Persists in a cookie; the new theme spreads from the button as a circle. */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    const apply = () => {
      root.dataset.theme = next;
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const x = e.clientX || window.innerWidth;
    const y = e.clientY || 0;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark theme"
      className={cx(
        "focus-ring relative grid size-8 shrink-0 place-items-center rounded-md text-fg-2 transition-colors hover:bg-muted hover:text-fg",
        className,
      )}
    >
      <Sun className="size-4 rotate-0 scale-100 transition-all duration-300 [[data-theme=dark]_&]:-rotate-90 [[data-theme=dark]_&]:scale-0" />
      <Moon className="absolute size-4 rotate-90 scale-0 transition-all duration-300 [[data-theme=dark]_&]:rotate-0 [[data-theme=dark]_&]:scale-100" />
    </button>
  );
}
