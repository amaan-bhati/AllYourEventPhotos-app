import { Check, Download, FileImage, Film, Link2, Loader2, Lock, ScanFace, Trash2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui";
import { MatchDemo } from "../components/match-demo";
import "./visuals.css";

/*
 * Animated story visuals for the marketing pages. Each one tells a single
 * point in a few seconds, loops forever and uses no JavaScript.
 */

const EASE = "cubic-bezier(0.16,1,0.3,1)";
/** Inline animation with a stagger. `both` keeps items hidden until their turn. */
const a = (name: string, dur: number, delay = 0, ease = EASE): CSSProperties => ({
  animation: `${name} ${dur}s ${ease} ${delay}s infinite both`,
});

/** Abstract photo: a soft gradient with one or more people in it. */
export function Photo({ hue, people = 2, className, style }: { hue: number; people?: number; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cx("relative overflow-hidden rounded-lg", className)}
      style={{ background: `linear-gradient(150deg, oklch(0.8 0.06 ${hue}), oklch(0.56 0.08 ${hue + 35}))`, ...style }}
    >
      <div className="absolute inset-x-0 bottom-0 flex h-[70%] items-end justify-center gap-[7%]">
        {Array.from({ length: people }, (_, i) => (
          <Figure key={i} size={people > 2 ? 0.7 : 1} />
        ))}
      </div>
    </div>
  );
}

export function Figure({ size = 1 }: { size?: number }) {
  return (
    <div className="flex flex-col items-center" style={{ width: `${26 * size}%` }}>
      <div className="aspect-square w-[55%] rounded-full bg-white/55" />
      <div className="mt-[6%] aspect-[2/1.1] w-full rounded-t-full bg-white/40" />
    </div>
  );
}

/** Phone outline used by several visuals. */
export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "relative w-[220px] overflow-hidden rounded-[34px] border-[6px] border-fg/85 bg-canvas shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)]",
        className,
      )}
    >
      <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-fg/85" />
      {children}
    </div>
  );
}

/** Rounded stage every visual sits in. */
export function Stage({ label, children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("relative overflow-hidden rounded-[28px] border border-line bg-surface", className)}>
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_0%,color-mix(in_oklab,var(--accent)_16%,transparent),transparent)]"
        style={a("v-glow", 6, 0, "ease-in-out")}
        aria-hidden
      />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]" aria-hidden />
      {label && (
        <div className="relative flex items-center gap-2 border-b border-line px-5 py-3 font-mono text-[11px] text-fg-3">
          <span className="flex gap-1">
            <span className="size-2 rounded-full bg-line-2" />
            <span className="size-2 rounded-full bg-line-2" />
            <span className="size-2 rounded-full bg-line-2" />
          </span>
          <span className="ml-2 truncate">{label}</span>
        </div>
      )}
      <div className="relative grid min-h-[320px] place-items-center p-6 sm:min-h-[380px] sm:p-10">{children}</div>
    </div>
  );
}

function UploadVisual() {
  const files = [
    { name: "DSC_0412.HEIC", size: "8.2 MB", icon: FileImage },
    { name: "IMG_2231.JPG", size: "5.1 MB", icon: FileImage },
    { name: "first-dance.MP4", size: "148 MB", icon: Film },
    { name: "DSC_0419.HEIC", size: "7.9 MB", icon: FileImage },
  ];
  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center justify-between font-mono text-[11px] text-fg-3">
        <span>Uploading to Day 1</span>
        <span>24 MB/s</span>
      </div>
      {files.map((f, i) => (
        <div key={f.name} className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3" style={a("v-in", 7, i * 0.35)}>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
            <f.icon className="size-4 text-fg-2" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-2 font-mono text-[11px]">
              <span className="truncate">{f.name}</span>
              <span className="text-fg-3">{f.size}</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
              <div className="h-full origin-left rounded-full bg-fg" style={a("v-fill", 7, 0.4 + i * 0.45, "cubic-bezier(0.4,0,0.2,1)")} />
            </div>
          </div>
          <span className="grid size-5 place-items-center rounded-full bg-ok text-black" style={a("v-pop", 7, 3.4 + i * 0.45)}>
            <Check className="size-3" strokeWidth={3} />
          </span>
        </div>
      ))}
    </div>
  );
}

const SUBS = {
  event: { title: "Summit 2026", subs: ["Day 1", "Workshops", "Awards", "After party"] },
  wedding: { title: "Wedding", subs: ["Haldi", "Mehendi", "Sangeet", "Reception"] },
};

function TreeVisual({ kind = "event" }: { kind?: keyof typeof SUBS }) {
  const { title, subs: names } = SUBS[kind];
  const subs = names.map((name, i) => ({ name, count: [212, 186, 341, 509][i], hue: [80, 140, 300, 20][i] }));
  return (
    <div className="w-full max-w-lg">
      <div className="mx-auto w-fit rounded-2xl border border-line-2 bg-canvas px-5 py-3 text-center" style={a("v-in", 8, 0)}>
        <p className="font-serif text-2xl leading-none">{title}</p>
        <p className="mt-1 font-mono text-[10px] text-fg-3">1,248 photos</p>
      </div>
      <div className="mx-auto h-6 w-px bg-line-2" style={a("v-in", 8, 0.3)} />
      <div className="mx-[12.5%] h-px bg-line-2" style={a("v-in", 8, 0.4)} />
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {subs.map((s, i) => (
          <div key={s.name} className="flex flex-col items-center" style={a("v-in", 8, 0.6 + i * 0.3)}>
            <div className="h-4 w-px bg-line-2" />
            <div className="w-full rounded-xl border border-line bg-canvas p-1.5 sm:p-2">
              <Photo hue={s.hue} people={i % 3 + 1} className="aspect-[4/3] rounded-md" />
              <p className="mt-1.5 truncate text-center text-[11px] font-medium sm:text-xs">{s.name}</p>
              <p className="text-center font-mono text-[9px] text-fg-3">{s.count}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventCardVisual() {
  const rows = [
    { label: "PIN", value: "4821", mono: true },
    { label: "Find my photos", value: "/s/k3Jx9", mono: true },
    { label: "Full gallery", value: "/s/Qm7pL", mono: true },
  ];
  return (
    <div className="w-full max-w-sm rounded-2xl border border-line-2 bg-canvas p-5 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.5)]" style={a("v-in", 7, 0)}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 rounded-full bg-ok/15 px-2 py-0.5 font-mono text-[10px] text-ok" style={a("v-pop", 7, 0.5)}>
          <span className="size-1.5 rounded-full bg-ok" /> Live
        </span>
        <span className="font-mono text-[10px] text-fg-3">13 Dec 2026</span>
      </div>
      <p className="mt-4 font-serif text-4xl leading-none" style={a("v-type", 7, 0.3, "steps(12)")}>
        Summit 2026
      </p>
      <div className="mt-5 space-y-2">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-center justify-between rounded-lg border border-line px-3 py-2" style={a("v-in", 7, 1.2 + i * 0.35)}>
            <span className="text-xs text-fg-2">{r.label}</span>
            <span className="font-mono text-xs">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProcessVisual() {
  const hues = [30, 200, 80, 320, 150, 10, 260, 60, 180];
  return (
    <div className="w-full max-w-sm">
      <div className="grid grid-cols-3 gap-2">
        {hues.map((h, i) => (
          <div key={i} className="relative">
            <Photo hue={h} people={(i % 3) + 1} className="aspect-square" />
            <div className="skeleton absolute inset-0 rounded-lg" style={a("v-unveil", 7, 0.3 + i * 0.25, "ease-out")} />
            <span
              className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-black/60 px-1.5 py-0.5 font-mono text-[9px] text-white"
              style={a("v-pop", 7, 1.3 + i * 0.25)}
            >
              <ScanFace className="size-2.5" /> {(i % 3) + 1}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center font-mono text-[11px] text-fg-3">thumbnail, preview and faces, per photo</p>
    </div>
  );
}

function LinksVisual() {
  const links = [
    { title: "Find my photos", tag: "selfie only", path: "/s/k3Jx9", body: "Guests see only photos they are in." },
    { title: "Full gallery", tag: "everything", path: "/s/Qm7pL", body: "Family browses every sub-event." },
  ];
  return (
    <div className="w-full max-w-sm space-y-3">
      {links.map((l, i) => (
        <div key={l.title} className="relative rounded-2xl border border-line bg-canvas p-4">
          <div className="absolute -inset-px rounded-2xl border-2 border-accent" style={a(i ? "v-xb" : "v-xa", 6, 0, "ease-in-out")} />
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{l.title}</p>
            <span className="rounded-full border border-line-2 px-2 py-0.5 font-mono text-[10px] text-fg-2">{l.tag}</span>
          </div>
          <p className="mt-1 text-xs text-fg-2">{l.body}</p>
          <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-fg-3">
            <Lock className="size-3" /> yourdomain.com{l.path}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Deterministic QR looking grid. */
const QR = Array.from({ length: 21 * 21 }, (_, i) => {
  const x = i % 21;
  const y = Math.floor(i / 21);
  const finder = (cx: number, cy: number) => {
    const dx = Math.abs(x - cx);
    const dy = Math.abs(y - cy);
    const d = Math.max(dx, dy);
    return d <= 3 ? d !== 2 : null;
  };
  const f = finder(3, 3) ?? finder(17, 3) ?? finder(3, 17);
  if (f !== null) return f;
  return ((x * 7 + y * 13 + x * y) % 5) < 2;
});

function QrVisual() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-2xl border border-line bg-white p-4 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.5)]">
        <div className="grid grid-cols-[repeat(21,minmax(0,1fr))] gap-0 size-44">
          {QR.map((on, i) => (
            <span key={i} className={on ? "bg-black" : ""} />
          ))}
        </div>
        <div className="absolute inset-x-3 h-0.5 rounded-full bg-accent shadow-[0_0_16px_var(--accent)]" style={a("v-scan", 3.5, 0, "ease-in-out")} />
      </div>
      <p className="mt-5 font-serif text-2xl">Scan for your photos</p>
      <p className="mt-1 font-mono text-[11px] text-fg-3">table cards · invites · the last slide</p>
    </div>
  );
}

function PinVisual() {
  const digits = ["4", "8", "2", "1"];
  return (
    <div className="w-full max-w-xs rounded-2xl border border-line bg-canvas p-5">
      <div className="flex items-center gap-3">
        <span className="relative grid size-9 place-items-center rounded-xl bg-muted">
          <Lock className="absolute size-4" style={a("v-xa", 6, 0, "ease-in-out")} />
          <span className="absolute inset-0 grid place-items-center rounded-xl bg-ok text-black" style={a("v-xb", 6, 0, "ease-in-out")}>
            <Check className="size-4" strokeWidth={3} />
          </span>
        </span>
        <div>
          <p className="text-sm font-medium">Enter the PIN</p>
          <p className="text-xs text-fg-3">4 digits, from the host</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {digits.map((d, i) => (
          <div key={i} className="relative grid h-14 place-items-center rounded-xl border border-line-2 bg-surface font-mono text-2xl">
            <span style={a("v-pop", 6, 0.4 + i * 0.4)}>{d}</span>
            <span className="absolute -inset-px rounded-xl border-2 border-ok" style={a("v-xb", 6, 0, "ease-in-out")} />
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-fg-3">5 wrong tries locks it for 15 minutes.</p>
    </div>
  );
}

function ChatVisual() {
  return (
    <Phone>
      <div className="flex h-[400px] flex-col justify-end gap-2 bg-[color-mix(in_oklab,var(--ok)_6%,var(--canvas))] p-3 pt-10">
        <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-surface px-3 py-2 text-[11px]" style={a("v-in", 8, 0.2)}>
          Photos from Saturday are up!
        </div>
        <div className="max-w-[85%] overflow-hidden rounded-2xl rounded-bl-md bg-surface text-[11px]" style={a("v-in", 8, 0.7)}>
          <Photo hue={30} people={2} className="aspect-[16/9] rounded-none" />
          <div className="p-2.5">
            <p className="font-medium">Summit 2026 · find your photos</p>
            <p className="mt-0.5 flex items-center gap-1 font-mono text-[9px] text-fg-3">
              <Link2 className="size-2.5" /> yourdomain.com/s/k3Jx9
            </p>
            <p className="mt-1.5 font-mono text-[10px]">PIN 4821</p>
          </div>
        </div>
        <div className="ml-auto flex gap-1 rounded-2xl rounded-br-md bg-ok/25 px-3 py-2.5" style={a("v-blip", 8, 1.6)}>
          {[0, 1, 2].map((d) => (
            <span key={d} className="size-1.5 animate-pulse rounded-full bg-fg-2" style={{ animationDelay: `${d * 150}ms` }} />
          ))}
        </div>
        <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-ok/25 px-3 py-2 text-[11px]" style={a("v-in", 8, 2.9)}>
          Found 23 of me in 10 seconds
        </div>
      </div>
    </Phone>
  );
}

function FaceScanVisual({ crowd }: { crowd?: boolean }) {
  const people = crowd ? 5 : 3;
  return (
    <div className="w-full max-w-md">
      <div className="relative">
        <Photo hue={crowd ? 300 : 40} people={people} className="aspect-[16/10] rounded-2xl" />
        {/* Same layout as the figures in Photo, so each box lands on a head. */}
        <div className="absolute inset-x-0 bottom-0 flex h-[70%] items-end justify-center gap-[7%]">
          {Array.from({ length: people }, (_, i) => (
            <div key={i} className="flex flex-col items-center" style={{ width: `${26 * (people > 2 ? 0.7 : 1)}%` }}>
              <div className="relative aspect-square w-[55%]">
                <div className="absolute -inset-[30%] rounded-md border-2 border-accent" style={a("v-pop", 7, 0.8 + i * 0.35)}>
                  <span className="absolute -top-4 left-0 whitespace-nowrap rounded bg-accent px-1 font-mono text-[8px] leading-3 text-white">
                    0.9{9 - (i % 3)}
                  </span>
                </div>
              </div>
              <div className="mt-[6%] aspect-[2/1.1] w-full" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_18px_var(--accent)]" style={a("v-scan", 7, 0, "ease-in-out")} />
      </div>
      <p className="mt-4 text-center font-mono text-[11px] text-fg-3">{people} faces found · no names, no tags</p>
    </div>
  );
}

const BARS = Array.from({ length: 36 }, (_, i) => ({ h: 0.35 + ((i * 37) % 60) / 100, d: 0.8 + ((i * 13) % 9) / 10 }));

function VectorVisual() {
  return (
    <div className="w-full max-w-md text-center">
      <div className="mx-auto grid size-20 place-items-center rounded-2xl border border-line bg-canvas" style={a("v-float", 4, 0, "ease-in-out")}>
        <ScanFace className="size-8 text-fg-2" />
      </div>
      <div className="mx-auto mt-6 flex h-24 items-end justify-center gap-[3px]">
        {BARS.map((b, i) => (
          <span
            key={i}
            className="w-1.5 origin-bottom rounded-full bg-fg/80"
            style={{ height: `${b.h * 100}%`, animation: `v-bar ${b.d}s ease-in-out ${i * 0.03}s infinite alternate both` }}
          />
        ))}
      </div>
      <p className="mt-5 font-mono text-[11px] text-fg-3">512 numbers per face · stored for this event only</p>
    </div>
  );
}

function SelfieVisual() {
  return (
    <Phone>
      <div className="relative h-[400px] bg-[linear-gradient(160deg,oklch(0.78_0.07_60),oklch(0.5_0.09_30))]">
        <div className="absolute inset-x-0 bottom-0 flex h-[70%] justify-center">
          <Figure size={2.6} />
        </div>
        <div className="absolute inset-[18%_14%_30%] rounded-[40%] border-2 border-white/70" />
        <div className="absolute inset-x-6 h-0.5 bg-white shadow-[0_0_16px_white]" style={a("v-scan", 6, 0, "ease-in-out")} />
        <div
          className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-2xl bg-canvas/95 p-2.5 text-[11px] shadow-lg"
          style={a("v-in", 6, 3)}
        >
          <span className="grid size-7 place-items-center rounded-full bg-ok text-black">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          <div>
            <p className="font-medium">23 photos found</p>
            <p className="text-[10px] text-fg-3">Selfie discarded</p>
          </div>
        </div>
      </div>
    </Phone>
  );
}

function GuestPageVisual() {
  const tiles = [
    { hue: 30, r: "aspect-[4/5]" },
    { hue: 200, r: "aspect-square" },
    { hue: 320, r: "aspect-square" },
    { hue: 90, r: "aspect-[4/5]" },
  ];
  return (
    <Phone>
      <div className="h-[400px] overflow-hidden pt-7">
        <Photo hue={40} people={2} className="aspect-[4/3] rounded-none" style={a("v-in", 8, 0)} />
        <div className="px-3 pt-3 text-center">
          <p className="font-mono text-[7px] uppercase tracking-[0.25em] text-fg-3" style={a("v-in", 8, 0.4)}>
            13 December 2026
          </p>
          <p className="mt-1 font-serif text-[26px] leading-none" style={a("v-in", 8, 0.6)}>
            Summit 2026
          </p>
          <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-lg border border-line p-1.5" style={a("v-in", 8, 0.9)}>
            {[0, 1, 2, 3].map((d) => (
              <span key={d} className="h-4 rounded border border-line-2 bg-surface" />
            ))}
          </div>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1 px-1">
          {tiles.map((t, i) => (
            <Photo key={i} hue={t.hue} people={(i % 2) + 1} className={cx(t.r, "rounded-md")} style={a("v-in", 8, 1.3 + i * 0.25)} />
          ))}
        </div>
      </div>
    </Phone>
  );
}

function CoverVisual() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative grid size-64 place-items-center rounded-2xl border border-dashed border-line-2">
        <Photo hue={30} people={2} className="absolute aspect-[3/2] w-[92%] rounded-xl" style={a("v-xa", 7, 0, "ease-in-out")} />
        <Photo hue={300} people={1} className="absolute aspect-[2/3] h-[92%] rounded-xl" style={a("v-xb", 7, 0, "ease-in-out")} />
      </div>
      <p className="mt-5 font-mono text-[11px] text-fg-3">landscape or portrait · shown whole, never cropped</p>
    </div>
  );
}

function HeadlineVisual() {
  return (
    <div className="text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-fg-3" style={a("v-in", 7, 0)}>
        13 December 2026
      </p>
      <p className="mt-3 font-serif text-6xl leading-none sm:text-7xl" style={a("v-type", 7, 0.3, "steps(16)")}>
        Launch <em className="italic text-fg-2">&amp;</em> After party
      </p>
      <p className="mx-auto mt-4 max-w-xs text-sm font-light text-fg-2" style={a("v-in", 7, 2.8)}>
        Two days of talks, music and late nights. Find yourself in every frame.
      </p>
    </div>
  );
}

function PickVisual() {
  const order = [4, 0, 7, 2, 5, 1];
  const hues = [20, 60, 120, 180, 240, 300, 340, 90, 150];
  return (
    <div className="w-full max-w-sm">
      <div className="grid grid-cols-3 gap-2">
        {hues.map((h, i) => {
          const n = order.indexOf(i);
          return (
            <div key={i} className="relative">
              <Photo hue={h} people={(i % 3) + 1} className="aspect-square" />
              {n >= 0 && (
                <span
                  className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-fg font-mono text-[11px] text-canvas ring-2 ring-canvas"
                  style={a("v-pop", 8, 0.5 + n * 0.45)}
                >
                  {n + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-center font-mono text-[11px] text-fg-3">pick up to 8, in the order guests see them</p>
    </div>
  );
}

function PrivacyVisual() {
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3">
      <div className="text-center">
        <div className="relative size-24 overflow-hidden rounded-2xl" style={a("v-dissolve", 7, 0, "ease-in-out")}>
          <Photo hue={50} people={1} className="size-full rounded-2xl" />
        </div>
        <p className="mt-2 font-mono text-[10px] text-fg-3">selfie.jpg</p>
      </div>
      <div className="flex flex-1 flex-col items-center gap-2">
        <div className="h-px w-full bg-[repeating-linear-gradient(90deg,var(--line-2)_0_6px,transparent_6px_12px)]" />
        <span className="flex items-center gap-1.5 rounded-full border border-line bg-canvas px-2.5 py-1 font-mono text-[10px] text-fg-2">
          <Loader2 className="size-3 animate-spin" /> compare in memory
        </span>
        <div className="h-px w-full bg-[repeating-linear-gradient(90deg,var(--line-2)_0_6px,transparent_6px_12px)]" />
      </div>
      <div className="text-center">
        <div className="grid size-24 place-items-center rounded-2xl border border-line bg-canvas">
          <span className="font-mono text-2xl">23</span>
        </div>
        <p className="mt-2 font-mono text-[10px] text-fg-3">matches</p>
      </div>
    </div>
  );
}

function ExpiryVisual() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative size-28">
        <svg viewBox="0 0 40 40" className="size-full -rotate-90">
          <circle cx="20" cy="20" r="18" fill="none" stroke="var(--line)" strokeWidth="2" />
          <circle
            cx="20"
            cy="20"
            r="18"
            fill="none"
            stroke="var(--fg)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="113"
            style={a("v-ring", 7, 0, "linear")}
          />
        </svg>
        <Lock className="absolute inset-0 m-auto size-6 text-fg-2" />
      </div>
      <div className="mt-6 flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 font-mono text-[11px]">
        <span className="text-fg-3">/photo.jpg?exp=…&amp;sig=…</span>
        <span className="relative inline-grid">
          <span className="text-ok [grid-area:1/1]" style={a("v-xa", 7, 0, "ease-in-out")}>
            valid
          </span>
          <span className="text-bad [grid-area:1/1]" style={a("v-xb", 7, 0, "ease-in-out")}>
            expired
          </span>
        </span>
      </div>
    </div>
  );
}

function DeleteVisual() {
  const hues = [20, 80, 140, 200, 260, 320];
  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-3 gap-2">
        {hues.map((h, i) => (
          <Photo key={i} hue={h} people={(i % 3) + 1} className="size-16" style={a("v-collapse", 7, i * 0.12)} />
        ))}
      </div>
      <div className="mt-6 grid size-12 place-items-center rounded-2xl border border-line bg-canvas" style={a("v-float", 3, 0, "ease-in-out")}>
        <Trash2 className="size-5 text-fg-2" />
      </div>
      <p className="mt-4 font-mono text-[11px] text-fg-3">files, previews and face records, all gone</p>
    </div>
  );
}

function DownloadVisual() {
  const hues = [30, 200, 80, 320, 150, 10];
  const picked = [0, 2, 3, 5];
  return (
    <div className="w-full max-w-sm">
      <div className="grid grid-cols-3 gap-2">
        {hues.map((h, i) => {
          const n = picked.indexOf(i);
          return (
            <div key={i} className="relative">
              <Photo hue={h} people={(i % 3) + 1} className="aspect-[4/5]" />
              {n >= 0 && (
                <span className="absolute inset-0 rounded-lg ring-2 ring-accent ring-inset" style={a("v-pop", 7, 0.4 + n * 0.35)}>
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-accent text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-canvas p-3" style={a("v-in", 7, 2)}>
        <Download className="size-4 text-fg-2" />
        <div className="flex-1">
          <div className="flex justify-between font-mono text-[11px]">
            <span>my-photos.zip</span>
            <span className="text-fg-3">48 MB</span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
            <div className="h-full origin-left rounded-full bg-fg" style={a("v-fill", 7, 2.3, "cubic-bezier(0.4,0,0.2,1)")} />
          </div>
        </div>
      </div>
    </div>
  );
}

function TerminalVisual() {
  const lines: [string, string, string?][] = [
    ["$", "git clone github.com/amaan-bhati/AllYourEventPhotos-core"],
    ["$", "cd AllYourEventPhotos-core && cp .env.example .env"],
    ["$", "docker compose up -d"],
    ["✓", "db        postgres + pgvector", "ok"],
    ["✓", "storage   s3 compatible", "ok"],
    ["✓", "face      detection + search", "ok"],
    ["✓", "web       http://localhost:3000", "ok"],
  ];
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-canvas font-mono text-[12px] leading-7 sm:text-[13px]">
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-line-2" />
        <span className="size-2.5 rounded-full bg-line-2" />
        <span className="size-2.5 rounded-full bg-line-2" />
        <span className="ml-3 text-[11px] text-fg-3">~/events</span>
      </div>
      <div className="overflow-x-auto p-4">
        {lines.map(([mark, text, tone], i) => (
          <p key={i} className="whitespace-nowrap" style={a("v-in", 9, 0.3 + i * 0.5)}>
            <span className={tone ? "text-ok" : "text-fg-3"}>{mark}</span> <span className={tone ? "text-fg-2" : ""}>{text}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

const VISUALS = {
  terminal: { label: "self-host", render: () => <TerminalVisual /> },
  upload: { label: "upload", render: () => <UploadVisual /> },
  tree: { label: "events / summit-2026", render: () => <TreeVisual /> },
  functions: { label: "events / wedding", render: () => <TreeVisual kind="wedding" /> },
  event: { label: "new event", render: () => <EventCardVisual /> },
  process: { label: "processing", render: () => <ProcessVisual /> },
  links: { label: "share links", render: () => <LinksVisual /> },
  qr: { label: "qr code", render: () => <QrVisual /> },
  pin: { label: "guest view", render: () => <PinVisual /> },
  chat: { label: "whatsapp", render: () => <ChatVisual /> },
  face: { label: "face detection", render: () => <FaceScanVisual /> },
  crowd: { label: "group photo", render: () => <FaceScanVisual crowd /> },
  vector: { label: "face index", render: () => <VectorVisual /> },
  selfie: { label: "selfie", render: () => <SelfieVisual /> },
  guest: { label: "guest page", render: () => <GuestPageVisual /> },
  cover: { label: "cover photo", render: () => <CoverVisual /> },
  headline: { label: "headline", render: () => <HeadlineVisual /> },
  pick: { label: "showcase", render: () => <PickVisual /> },
  privacy: { label: "selfie search", render: () => <PrivacyVisual /> },
  expiry: { label: "signed url", render: () => <ExpiryVisual /> },
  delete: { label: "delete event", render: () => <DeleteVisual /> },
  download: { label: "download", render: () => <DownloadVisual /> },
} as const;

export type VisualKey = keyof typeof VISUALS | "match";

/** A story visual on its stage. `match` is the full width selfie match demo. */
export function Visual({ name, className }: { name: VisualKey; className?: string }) {
  if (name === "match") return <MatchDemo />;
  const v = VISUALS[name];
  return (
    <Stage label={v.label} className={className}>
      {v.render()}
    </Stage>
  );
}
