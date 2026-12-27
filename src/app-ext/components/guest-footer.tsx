import Link from "next/link";
import { brand } from "../brand";

/** Footer on guest pages: the app's main growth loop. */
export function GuestFooter() {
  return (
    <footer className="mt-12 border-t border-neutral-200 py-6 text-center text-xs text-neutral-500">
      Shared with {brand.name} ·{" "}
      <Link href="/" className="underline">
        Share your own event photos
      </Link>
    </footer>
  );
}
