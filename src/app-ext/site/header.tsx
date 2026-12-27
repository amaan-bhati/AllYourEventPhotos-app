"use client";

import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ThemeToggle } from "@/components/client-ui";
import { buttonClass, cx, Wordmark } from "@/components/ui";
import { FEATURES, USE_CASES, type Feature, type UseCase } from "./content";

export type Cta = { href: string; label: string; external: boolean };

/** Sticky site header: menus on desktop, a full sheet on phones. */
export function SiteHeader({ cta, signIn }: { cta: Cta; signIn: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-canvas/75 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" onClick={close} className="focus-ring rounded-md" aria-label="Home">
          <Wordmark className="text-[15px]" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <Dropdown label="Features">
            <div className="grid w-[560px] grid-cols-2 gap-1 p-2">
              {FEATURES.map((f) => (
                <MenuLink key={f.slug} href={`/features/${f.slug}`} item={f} />
              ))}
            </div>
            <Link
              href="/features"
              className="flex items-center justify-between border-t border-line px-4 py-3 text-[13px] text-fg-2 transition-colors hover:bg-muted hover:text-fg"
            >
              All features <ArrowRight className="size-3.5" />
            </Link>
          </Dropdown>
          <Dropdown label="Use cases">
            <div className="grid w-[300px] gap-1 p-2">
              {USE_CASES.map((u) => (
                <MenuLink key={u.slug} href={`/use-cases/${u.slug}`} item={u} />
              ))}
            </div>
          </Dropdown>
          <NavLink href="/docs">Docs</NavLink>
          <NavLink href="/about">About</NavLink>
          <NavLink href="/faq">FAQ</NavLink>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          {signIn && (
            <Link href="/login" className={buttonClass("ghost", "sm", "hidden sm:inline-flex")}>
              Sign in
            </Link>
          )}
          <CtaLink cta={cta} className={buttonClass("primary", "sm", "hidden sm:inline-flex")} />
          <button
            onClick={() => setOpen((o) => !o)}
            className={buttonClass("ghost", "icon", "lg:hidden")}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[calc(100svh-3.5rem)] animate-fade overflow-y-auto border-t border-line bg-canvas lg:hidden">
          <div className="mx-auto max-w-6xl space-y-7 px-5 py-6">
            <MobileGroup title="Features">
              {FEATURES.map((f) => (
                <MenuLink key={f.slug} href={`/features/${f.slug}`} item={f} onClick={close} />
              ))}
            </MobileGroup>
            <MobileGroup title="Use cases">
              {USE_CASES.map((u) => (
                <MenuLink key={u.slug} href={`/use-cases/${u.slug}`} item={u} onClick={close} />
              ))}
            </MobileGroup>
            <MobileGroup title="More">
              {[
                ["/docs", "Docs"],
                ["/about", "About"],
                ["/faq", "FAQ"],
                ["/open-source", "Open source"],
              ].map(([href, label]) => (
                <Link key={href} href={href} onClick={close} className="block rounded-lg px-3 py-2.5 text-[15px] font-medium hover:bg-muted">
                  {label}
                </Link>
              ))}
            </MobileGroup>
            <div className="grid gap-2 pb-[env(safe-area-inset-bottom)]">
              <CtaLink cta={cta} className={buttonClass("primary", "lg", "w-full")} onClick={close} />
              {signIn && (
                <Link href="/login" onClick={close} className={buttonClass("secondary", "lg", "w-full")}>
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/** The main call to action, as a page link or an outside link. */
export function CtaLink({ cta, className, onClick }: { cta: Cta; className?: string; onClick?: () => void }) {
  const body = (
    <>
      {cta.label}
      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
    </>
  );
  return cta.external ? (
    <a href={cta.href} onClick={onClick} className={cx("group gap-1.5", className)} target="_blank" rel="noopener">
      {body}
    </a>
  ) : (
    <Link href={cta.href} onClick={onClick} className={cx("group gap-1.5", className)}>
      {body}
    </Link>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="focus-ring rounded-md px-3 py-1.5 text-[13px] font-medium text-fg-2 transition-colors hover:text-fg">
      {children}
    </Link>
  );
}

/** Opens on hover and on keyboard focus, no state needed. */
function Dropdown({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="group relative">
      <button className="focus-ring flex items-center gap-1 rounded-md px-3 py-1.5 text-[13px] font-medium text-fg-2 transition-colors group-hover:text-fg">
        {label}
        <ChevronDown className="size-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" />
      </button>
      <div className="invisible absolute left-1/2 top-full -translate-x-1/2 translate-y-1 pt-2 opacity-0 transition-[opacity,translate,visibility] duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]">{children}</div>
      </div>
    </div>
  );
}

function MenuLink({ href, item, onClick }: { href: string; item: Feature | UseCase; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="group/item flex gap-3 rounded-lg p-3 transition-colors hover:bg-muted">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-canvas transition-colors group-hover/item:border-line-2">
        <item.icon className="size-4 text-fg-2 transition-colors group-hover/item:text-fg" />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium">{item.name}</span>
        <span className="mt-0.5 block text-xs leading-snug text-fg-3">{item.blurb}</span>
      </span>
    </Link>
  );
}

function MobileGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">{title}</p>
      <div className="mt-2 grid gap-0.5">{children}</div>
    </div>
  );
}
