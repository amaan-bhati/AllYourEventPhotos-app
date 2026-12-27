"use client";

import { Download, QrCode } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui";

const pill =
  "focus-ring inline-flex h-7 items-center gap-1.5 rounded-md border border-line-2 px-2.5 text-xs font-medium text-fg-2 transition-colors hover:bg-muted hover:text-fg";

/** QR code (for printing at the venue) and WhatsApp share for one link. */
export function LinkExtras({ title, eventName, url }: { title: string; eventName: string; url: string }) {
  const [qr, setQr] = useState("");
  const [open, setOpen] = useState(false);
  useEffect(() => {
    QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#0a0a0a", light: "#ffffff" } }).then(setQr);
  }, [url]);
  const message = `Photos from ${eventName}: ${url}\nAsk the host for the PIN.`;
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={pill}>
          <WhatsApp className="size-3.5 text-[#25D366]" /> WhatsApp
        </a>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={cx(pill, open && "bg-muted text-fg")}>
          <QrCode className="size-3.5" /> QR code
        </button>
      </div>
      <div className={cx("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <div className="mt-3 flex items-center gap-4 rounded-lg border border-line bg-canvas p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {qr && <img src={qr} alt={`QR code for ${title}`} className="size-24 rounded-md" />}
            <div className="space-y-2 text-xs text-fg-2">
              <p>Print it on table cards or the welcome board.</p>
              {qr && (
                <a href={qr} download={`${eventName} - ${title} QR.png`} className={pill}>
                  <Download className="size-3.5" /> Download PNG
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WhatsApp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.34A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.03.8.8-2.95-.2-.31a8.2 8.2 0 1 1 6.93 3.8Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.96-.14.17-.29.19-.54.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.85 2.03 4.76 4.76 0 0 0 1 2.53 10.9 10.9 0 0 0 4.17 3.68c1.55.67 2.16.73 2.94.61.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.17-.47-.29Z" />
    </svg>
  );
}
