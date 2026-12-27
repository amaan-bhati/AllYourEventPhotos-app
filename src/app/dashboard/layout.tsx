import Link from "next/link";
import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/client-ui";
import { LogoutButton } from "@/components/logout-button";
import { Logo } from "@/components/ui";
import { currentUser } from "@/lib/auth";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          <div className="flex min-w-0 items-center gap-3 text-sm">
            <Link href="/dashboard" className="shrink-0 transition-opacity hover:opacity-70" aria-label="Dashboard">
              <Logo className="size-5" />
            </Link>
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-line-2" aria-hidden>
              <path d="M16.88 3.55 7.12 20.45" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="flex min-w-0 items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-gradient-to-br from-fg-3 to-fg text-[10px] font-semibold text-canvas">
                {initial}
              </span>
              <span className="truncate font-medium">{user.name || user.email}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden font-mono text-xs text-fg-3 md:inline">{user.email}</span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">{children}</main>
    </div>
  );
}
