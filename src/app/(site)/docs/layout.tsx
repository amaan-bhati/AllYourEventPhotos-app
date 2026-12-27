import { DocsNav } from "@/app-ext/site/docs-nav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-x-12 px-5 py-12 sm:py-16 lg:grid-cols-[220px_minmax(0,1fr)]">
      <DocsNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
