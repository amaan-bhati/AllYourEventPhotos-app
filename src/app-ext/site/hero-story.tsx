import { Check, Download, FolderTree, ImageUp, ScanFace, Camera, Images, Lock } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui";
import { Figure, Photo } from "./visuals";
import "./visuals.css";

/*
 * Landing hero: the whole product as one looping story. Five scenes play in
 * turn (create, upload, detect, selfie, results) with a step tracker on top.
 * Pure CSS: every element runs on the same 16s loop with its own offset.
 */

const LOOP = 16;
const SCENE = LOOP / 5;
const EASE = "cubic-bezier(0.16,1,0.3,1)";
const at = (name: string, scene: number, offset = 0, ease = EASE): CSSProperties => ({
  animation: `${name} ${LOOP}s ${ease} ${scene * SCENE + offset}s infinite both`,
});

const STEPS = [
  { label: "Create", icon: FolderTree },
  { label: "Upload", icon: ImageUp },
  { label: "Detect", icon: ScanFace },
  { label: "Selfie", icon: Camera },
  { label: "Your photos", icon: Images },
];

export function HeroStory() {
  return (
    <div className="relative mx-auto w-full max-w-5xl animate-enter text-left [animation-delay:200ms]">
      <div
        className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 bg-[radial-gradient(60%_60%_at_50%_30%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)] blur-2xl"
        aria-hidden
      />
      <div className="relative overflow-hidden rounded-[28px] border border-line bg-surface shadow-[0_40px_120px_-40px_rgb(0_0_0/0.6)]">
        {/* Step tracker */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-line px-3 py-2.5 sm:gap-2 sm:px-4">
          {STEPS.map((s, i) => (
            <div key={s.label} className="relative shrink-0 overflow-hidden rounded-full">
              <div className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-fg-3">
                <s.icon className="size-3.5" />
                <span className={cx(i > 0 && "hidden sm:inline")}>{s.label}</span>
              </div>
              <div className="absolute inset-0 rounded-full bg-fg text-canvas" style={at("h-step", i, 0, "linear")}>
                <div className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium">
                  <s.icon className="size-3.5" />
                  <span>{s.label}</span>
                </div>
                <div className="absolute inset-x-3 bottom-0.5 h-px origin-left bg-canvas/50" style={at("h-prog", i, 0, "linear")} />
              </div>
            </div>
          ))}
          <span className="ml-auto hidden shrink-0 pl-4 font-mono text-[11px] text-fg-3 md:inline">summit-2026</span>
        </div>

        <div className="relative h-[400px] sm:h-[440px]">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]" aria-hidden />
          <Scene i={0}>
            <CreateScene />
          </Scene>
          <Scene i={1}>
            <UploadScene />
          </Scene>
          <Scene i={2}>
            <DetectScene />
          </Scene>
          <Scene i={3}>
            <SelfieScene />
          </Scene>
          <Scene i={4}>
            <ResultScene />
          </Scene>
        </div>
      </div>
    </div>
  );
}

function Scene({ i, children }: { i: number; children: ReactNode }) {
  return (
    <div className="absolute inset-0 grid place-items-center p-5 sm:p-10" style={at("h-scene", i)}>
      {children}
    </div>
  );
}

function Caption({ scene, children }: { scene: number; children: ReactNode }) {
  return (
    <p className="mt-6 text-center font-mono text-[11px] text-fg-3" style={at("h-in", scene, 0.5)}>
      {children}
    </p>
  );
}

function CreateScene() {
  const subs = ["Day 1", "Workshops", "Awards", "After party"];
  return (
    <div className="flex w-full max-w-xl flex-col items-center">
      <div className="w-64 rounded-2xl border border-line-2 bg-canvas p-4 shadow-[0_20px_50px_-24px_rgb(0_0_0/0.6)]" style={at("h-pop", 0, 0.15)}>
        <div className="flex items-center justify-between font-mono text-[10px] text-fg-3">
          <span>New event</span>
          <span className="flex items-center gap-1">
            <Lock className="size-2.5" /> PIN 4821
          </span>
        </div>
        <p className="mt-2 font-serif text-4xl leading-none">Summit 2026</p>
      </div>
      <div className="h-6 w-px bg-line-2" style={at("h-in", 0, 0.5)} />
      <div className="grid w-full grid-cols-4 gap-2">
        {subs.map((name, i) => (
          <div key={name} className="rounded-xl border border-line bg-canvas p-1.5" style={at("h-in", 0, 0.7 + i * 0.22)}>
            <div className="skeleton aspect-[4/3] rounded-md" />
            <p className="mt-1.5 truncate text-center text-[11px] font-medium">{name}</p>
          </div>
        ))}
      </div>
      <Caption scene={0}>one event, sorted into sub-events</Caption>
    </div>
  );
}

function UploadScene() {
  const hues = [30, 200, 80, 320, 150, 10, 260, 60, 180, 290, 110, 340];
  return (
    <div className="w-full max-w-xl">
      <div className="flex items-center justify-between font-mono text-[11px] text-fg-3" style={at("h-in", 1, 0.1)}>
        <span>Uploading to Day 1</span>
        <span>1,248 photos · 24 MB/s</span>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full origin-left rounded-full bg-fg" style={at("h-fill", 1, 0.2, "cubic-bezier(0.4,0,0.2,1)")} />
      </div>
      <div className="mt-4 grid grid-cols-6 gap-1.5">
        {hues.map((h, i) => (
          <Photo key={i} hue={h} people={(i % 3) + 1} className="aspect-square" style={at("h-pop", 1, 0.3 + i * 0.09)} />
        ))}
      </div>
      <Caption scene={1}>HEIC, JPG, PNG, MOV and MP4 · originals untouched</Caption>
    </div>
  );
}

function DetectScene() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center">
      <div className="relative w-full max-w-md">
        <Photo hue={40} people={3} className="aspect-[16/10] rounded-2xl" />
        <div className="absolute inset-x-0 bottom-0 flex h-[70%] items-end justify-center gap-[7%]">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center" style={{ width: "18.2%" }}>
              <div className="relative aspect-square w-[55%]">
                <div className="absolute -inset-[30%] rounded-md border-2 border-accent" style={at("h-pop", 2, 0.6 + i * 0.3)}>
                  <span className="absolute -top-4 left-0 rounded bg-accent px-1 font-mono text-[8px] leading-3 text-white">
                    face {i + 1}
                  </span>
                </div>
              </div>
              <div className="mt-[6%] aspect-[2/1.1] w-full" />
            </div>
          ))}
        </div>
        <div className="absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_18px_var(--accent)]" style={at("h-scan", 2, 0.1, "ease-in-out")} />
      </div>
      <Caption scene={2}>3,904 faces indexed · no names, no tags</Caption>
    </div>
  );
}

function SelfieScene() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-60 w-44 overflow-hidden rounded-[28px] border-[5px] border-fg/85 bg-[linear-gradient(160deg,oklch(0.78_0.07_60),oklch(0.5_0.09_30))] sm:h-64 sm:w-48">
        <div className="absolute inset-x-0 bottom-0 flex h-[72%] justify-center">
          <Figure size={2.6} />
        </div>
        <div className="absolute inset-[16%_14%_30%] rounded-[40%] border-2 border-white/70" />
        <div className="absolute inset-x-4 h-0.5 bg-white shadow-[0_0_16px_white]" style={at("h-scan", 3, 0.4, "ease-in-out")} />
      </div>
      <div
        className="-mt-5 flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 font-mono text-[11px] shadow-lg"
        style={at("h-pop", 3, 1.6)}
      >
        <span className="size-1.5 rounded-full bg-ok" /> selfie.jpg · compared, never stored
      </div>
      <Caption scene={3}>guests open the link, type the PIN, take a selfie</Caption>
    </div>
  );
}

function ResultScene() {
  const tiles = [
    { hue: 30, hit: true }, { hue: 200 }, { hue: 80, hit: true }, { hue: 320 }, { hue: 150 }, { hue: 10, hit: true },
    { hue: 260 }, { hue: 60 }, { hue: 180, hit: true }, { hue: 290 }, { hue: 110, hit: true }, { hue: 340 },
  ];
  let n = 0;
  return (
    <div className="w-full max-w-xl">
      <div className="grid grid-cols-6 gap-1.5">
        {tiles.map((t, i) => {
          const order = t.hit ? n++ : -1;
          return (
            <div key={i} className="relative">
              <Photo hue={t.hue} people={(i % 3) + 1} className="aspect-square" style={t.hit ? undefined : at("h-dim", 4, 0.2)} />
              {t.hit && (
                <div className="absolute -inset-[3px] rounded-[10px] border-2 border-accent" style={at("h-pop", 4, 0.3 + order * 0.15)}>
                  <span className="absolute -top-2 right-0.5 rounded bg-accent px-1 font-mono text-[9px] leading-4 text-white">
                    0.9{8 - (order % 3)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div
        className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-2xl border border-line bg-canvas p-2 pl-3 shadow-[0_20px_50px_-24px_rgb(0_0_0/0.6)]"
        style={at("h-pop", 4, 1.2)}
      >
        <span className="grid size-6 place-items-center rounded-full bg-ok text-black">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
        <span className="text-sm font-medium">23 photos of you</span>
        <span className="flex items-center gap-1.5 rounded-lg bg-fg px-3 py-1.5 text-xs font-medium text-canvas">
          <Download className="size-3.5" /> Save all
        </span>
      </div>
    </div>
  );
}
