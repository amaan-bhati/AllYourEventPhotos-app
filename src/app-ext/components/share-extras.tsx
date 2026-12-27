"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

type Links = { match: string; full: string };

/** QR codes (for printing at the venue) and WhatsApp share for both links. */
export function ShareExtras({ eventName, links }: { eventName: string; links: Links }) {
  return (
    <div className="grid gap-4 border-t border-neutral-100 pt-4 sm:grid-cols-2">
      <LinkExtras title="Find my photos" eventName={eventName} url={links.match} />
      <LinkExtras title="Full gallery" eventName={eventName} url={links.full} />
    </div>
  );
}

function LinkExtras({ title, eventName, url }: { title: string; eventName: string; url: string }) {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(url, { width: 512, margin: 1 }).then(setQr);
  }, [url]);
  const message = `Photos from ${eventName}: ${url}\nAsk the host for the PIN.`;
  return (
    <div className="flex items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {qr && <img src={qr} alt={`QR code for ${title}`} className="h-24 w-24 rounded border border-neutral-200" />}
      <div className="space-y-2 text-sm">
        <p className="font-medium">{title}</p>
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#25D366] px-3 py-1.5 font-medium text-white"
          >
            Share on WhatsApp
          </a>
          {qr && (
            <a
              href={qr}
              download={`${eventName} - ${title} QR.png`}
              className="rounded-lg border border-neutral-300 px-3 py-1.5 font-medium hover:bg-neutral-50"
            >
              Download QR
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
