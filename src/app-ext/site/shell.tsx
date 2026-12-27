import type { ReactNode } from "react";
import { primaryCta, siteOnly } from "./config";
import { SiteFooter } from "./footer";
import { SiteHeader } from "./header";

/** Header, page and footer for every public page. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <SiteHeader cta={primaryCta()} signIn={!siteOnly()} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <noscript>
        <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
      </noscript>
    </div>
  );
}
