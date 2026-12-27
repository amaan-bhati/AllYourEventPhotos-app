"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Sized = { id: string; width?: number | null; height?: number | null };

/** Height per unit of width. Clamped so panoramas and tall crops still look good. */
export const ratioOf = (p: Sized) => Math.min(1.8, Math.max(0.55, p.width && p.height ? p.height / p.width : 1));

/**
 * Pinterest-style columns. Each item goes to the shortest column, in order, so
 * appending more photos (infinite scroll) never moves the ones already on screen.
 */
export function Masonry<T extends Sized>({
  items,
  render,
  maxCols = 5,
}: {
  items: T[];
  render: (item: T, index: number) => ReactNode;
  maxCols?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(2);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setCols(Math.min(maxCols, w >= 1120 ? 5 : w >= 840 ? 4 : w >= 560 ? 3 : 2));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxCols]);

  const columns = useMemo(() => {
    const out = Array.from({ length: cols }, () => ({ h: 0, items: [] as { item: T; index: number }[] }));
    items.forEach((item, index) => {
      const col = out.reduce((a, b) => (b.h < a.h ? b : a));
      col.items.push({ item, index });
      col.h += ratioOf(item) + 0.04;
    });
    return out;
  }, [items, cols]);

  return (
    <div ref={ref} className="flex items-start gap-1.5 sm:gap-2.5">
      {columns.map((c, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2.5">
          {c.items.map(({ item, index }) => render(item, index))}
        </div>
      ))}
    </div>
  );
}
