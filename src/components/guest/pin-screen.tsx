"use client";

import { Check, Lock } from "lucide-react";
import { useRef, useState } from "react";
import { ThemeToggle } from "../client-ui";
import { api, cx, ErrorText, Spinner } from "../ui";

/** 4 box PIN pad. Submits on the 4th digit, shakes and clears on a wrong PIN. */
export function PinScreen({ token, name, onUnlocked }: { token: string; name: string; onUnlocked: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  const [focused, setFocused] = useState(true);
  const input = useRef<HTMLInputElement>(null);

  async function submit(value: string) {
    setState("busy");
    setError("");
    try {
      await api(`/api/share/${token}/unlock`, { method: "POST", body: JSON.stringify({ pin: value }) });
      setState("ok");
      setTimeout(onUnlocked, 450);
    } catch (e) {
      setError((e as Error).message);
      setState("bad");
      setTimeout(() => {
        setPin("");
        setState("idle");
        input.current?.focus();
      }, 420);
    }
  }

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-16">
      <div className="bg-grid mask-fade pointer-events-none absolute inset-0" aria-hidden />
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="relative w-full max-w-sm animate-enter text-center">
        <div
          className={cx(
            "mx-auto grid size-12 place-items-center rounded-2xl border bg-surface shadow-sm transition-colors duration-300",
            state === "ok" ? "border-ok/40 text-ok" : "border-line",
          )}
        >
          {state === "ok" ? <Check className="size-5 animate-pop" /> : <Lock className="size-5" />}
        </div>
        <p className="mt-6 font-mono text-xs uppercase tracking-wider text-fg-3">Private event</p>
        <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight">{name}</h1>
        <p className="mt-2 text-sm text-fg-2">Enter the 4 digit PIN from the host.</p>

        <div
          className={cx("relative mx-auto mt-8 flex w-fit gap-3", state === "bad" && "animate-shake")}
          onClick={() => input.current?.focus()}
        >
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pin.length;
            const active = focused && state === "idle" && i === pin.length;
            return (
              <div
                key={i}
                className={cx(
                  "relative grid size-14 place-items-center rounded-xl border bg-surface font-mono text-2xl transition-all duration-200",
                  state === "bad" && "border-bad/60 text-bad",
                  state === "ok" && "border-ok/50 text-ok",
                  state !== "bad" && state !== "ok" && (active ? "border-accent shadow-[0_0_0_3px_var(--ring)]" : filled ? "border-fg-3" : "border-line-2"),
                )}
              >
                {filled && <span className="animate-pop">{pin[i]}</span>}
                {active && <span className="absolute h-6 w-px animate-pulse bg-fg" />}
              </div>
            );
          })}
          <input
            ref={input}
            value={pin}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 4);
              setPin(v);
              if (v.length === 4 && state === "idle") submit(v);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            disabled={state === "busy" || state === "ok"}
            aria-label="PIN"
            className="absolute inset-0 cursor-default opacity-0"
          />
        </div>

        <div className="mt-6 flex h-5 justify-center">
          {state === "busy" ? (
            <span className="flex items-center gap-2 text-[13px] text-fg-2">
              <Spinner className="size-3.5" /> Checking
            </span>
          ) : (
            <ErrorText>{error}</ErrorText>
          )}
        </div>
      </div>
    </main>
  );
}
