import Link from "next/link";
import { Logo } from "@/components/ui";
import { brand } from "../brand";

/** Footer on guest pages: the app's main growth loop. */
export function GuestFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[13px] text-fg-3">
        <span className="flex items-center gap-2">
          <Logo className="size-3.5" /> Shared with {brand.name}
        </span>
        <Link href="/" className="font-medium text-fg-2 transition-colors hover:text-fg">
          Share your own event photos →
        </Link>
      </div>
    </footer>
  );
}
