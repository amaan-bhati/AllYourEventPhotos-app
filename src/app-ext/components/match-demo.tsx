import type { CSSProperties } from "react";

/**
 * Landing hero visual: a scan sweeps an event's photos, the selfie's matches light up.
 * Pure CSS loop, no JS. Tiles are abstract "photos" with 1 to 3 people in them.
 */
const TILES = [
  [42, 2, 0], [210, 1, 0], [28, 3, 1], [350, 1, 0], [18, 2, 0], [190, 2, 1],
  [60, 1, 1], [12, 3, 0], [230, 2, 0], [36, 1, 0], [300, 2, 1], [80, 3, 0],
  [25, 2, 0], [170, 1, 1], [48, 2, 0], [260, 3, 0], [8, 1, 0], [205, 2, 1],
] as const;

const LOOP = "6.5s";

export function MatchDemo() {
  return (
    <div className="relative mx-auto w-full max-w-3xl animate-enter [animation-delay:200ms]">
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-line-2 to-transparent" aria-hidden />
      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_80px_-24px_rgb(0_0_0/0.25)]">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] text-fg-3">
          <span>reception / all photos</span>
          <span className="hidden sm:inline">1,248 files</span>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[150px_1fr] sm:p-5">
          <div className="flex items-center gap-3 sm:flex-col sm:items-start">
            <div className="relative grid size-16 place-items-center overflow-hidden rounded-xl bg-[linear-gradient(150deg,oklch(0.82_0.07_60),oklch(0.62_0.09_35))] sm:size-[150px]">
              <Person scale={1.6} />
              <Corners />
            </div>
            <div className="space-y-1 font-mono text-[11px] text-fg-3">
              <p className="text-fg-2">selfie.jpg</p>
              <p>never stored</p>
            </div>
          </div>

          <div className="relative">
            <ul className="grid grid-cols-6 gap-1.5">
              {TILES.map(([hue, people, hit], i) => (
                <li key={i} className="relative aspect-square">
                  <div
                    className="absolute inset-0 overflow-hidden rounded-md"
                    style={{
                      background: `linear-gradient(${120 + i * 17}deg, oklch(0.78 0.06 ${hue}), oklch(0.55 0.08 ${hue + 30}))`,
                      animation: hit ? undefined : `demo-dim ${LOOP} ease-out infinite`,
                    }}
                  >
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-center gap-[6%]">
                      {Array.from({ length: people }, (_, k) => (
                        <Person key={k} scale={people === 1 ? 1 : 0.75} />
                      ))}
                    </div>
                  </div>
                  {!!hit && (
                    <div
                      className="absolute -inset-[3px] rounded-[9px] border-2 border-accent"
                      style={{ animation: `demo-hit ${LOOP} cubic-bezier(0.16,1,0.3,1) infinite`, animationDelay: `${(i % 6) * 40}ms` } as CSSProperties}
                    >
                      <span className="absolute -top-2 right-0.5 rounded bg-accent px-1 font-mono text-[9px] leading-4 text-white">
                        0.{90 + (i % 8)}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div
              className="pointer-events-none absolute inset-x-0 h-12 -translate-y-full bg-gradient-to-b from-transparent to-accent/25"
              style={{ animation: `demo-scan ${LOOP} linear infinite` }}
              aria-hidden
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-accent shadow-[0_0_12px_var(--accent)]" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[11px]">
          <span className="text-fg-3">match ≥ 0.40 · cosine</span>
          <span className="text-fg" style={{ animation: `demo-count ${LOOP} ease-out infinite` }}>
            6 photos found · 0.4s
          </span>
        </div>
      </div>
    </div>
  );
}

function Person({ scale = 1 }: { scale?: number }) {
  return (
    <svg viewBox="0 0 20 24" className="w-[34%] text-black/20" style={{ width: `${34 * scale}%` }} aria-hidden>
      <circle cx="10" cy="7" r="4.5" fill="currentColor" />
      <path d="M1 24c0-6 4-9.5 9-9.5s9 3.5 9 9.5z" fill="currentColor" />
    </svg>
  );
}

function Corners() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-[14%] text-white/90" fill="none" aria-hidden>
      <path d="M2 22V2h20M78 2h20v20M98 78v20H78M22 98H2V78" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
