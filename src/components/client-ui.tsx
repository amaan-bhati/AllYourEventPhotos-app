"use client";

import { Check, Copy } from "lucide-react";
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
