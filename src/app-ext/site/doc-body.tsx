import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/client-ui";
import { anchor, DOCS, type Doc } from "./docs";
import { Reveal } from "./reveal";
import { Visual } from "./visuals";

/** A docs page: title, story visual, sections, then previous and next. */
export function DocBody({ doc }: { doc: Doc }) {
  const i = DOCS.findIndex((d) => d.slug === doc.slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_200px]">
      <article className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-3">{doc.group}</p>
        <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">{doc.title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg-2">{doc.summary}</p>

        {doc.visual && (
          <Reveal className="mt-10">
            <Visual name={doc.visual} />
          </Reveal>
        )}

        <div className="mt-12 space-y-12">
          {doc.blocks.map((b) => (
            <section key={b.h} id={anchor(b.h)} className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight">
                <a href={`#${anchor(b.h)}`} className="hover:underline hover:decoration-line-2 hover:underline-offset-4">
                  {b.h}
                </a>
              </h2>
              {b.p?.map((t) => (
                <p key={t} className="mt-3 text-[15px] leading-relaxed text-fg-2">
                  {t}
                </p>
              ))}
              {b.steps && (
                <ol className="mt-5 space-y-3">
                  {b.steps.map((t, n) => (
                    <li key={t} className="flex gap-4">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line-2 font-mono text-[11px] text-fg-2">
                        {n + 1}
                      </span>
                      <span className="pt-0.5 text-[15px] leading-relaxed text-fg-2">{t}</span>
                    </li>
                  ))}
                </ol>
              )}
              {b.list && (
                <ul className="mt-4 space-y-2 pl-5 text-[15px] leading-relaxed text-fg-2 [&>li]:list-disc">
                  {b.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {b.table && (
                <div className="mt-5 overflow-hidden rounded-xl border border-line">
                  {b.table.map(([k, v]) => (
                    <div key={k} className="grid gap-1 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[200px_1fr] sm:gap-4">
                      <span className="font-mono text-[13px]">{k}</span>
                      <span className="text-sm text-fg-2">{v}</span>
                    </div>
                  ))}
                </div>
              )}
              {b.code && (
                <div className="mt-5 overflow-hidden rounded-xl border border-line bg-surface">
                  <div className="flex items-center justify-between border-b border-line px-4 py-1.5 font-mono text-[11px] text-fg-3">
                    <span>terminal</span>
                    <CopyButton value={b.code} className="-mr-2 size-7" />
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">
                    <code>{b.code}</code>
                  </pre>
                </div>
              )}
              {b.tip && (
                <p className="mt-5 flex gap-3 rounded-xl border border-line bg-surface p-4 text-sm leading-relaxed text-fg-2">
                  <Info className="mt-0.5 size-4 shrink-0 text-accent" />
                  {b.tip}
                </p>
              )}
            </section>
          ))}
        </div>

        <div className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={`/docs/${prev.slug}`} className="group rounded-xl border border-line p-4 transition-colors hover:border-line-2">
              <span className="flex items-center gap-1.5 text-xs text-fg-3">
                <ArrowLeft className="size-3" /> Previous
              </span>
              <span className="mt-1 block font-medium">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/docs/${next.slug}`} className="group rounded-xl border border-line p-4 text-right transition-colors hover:border-line-2">
              <span className="flex items-center justify-end gap-1.5 text-xs text-fg-3">
                Next <ArrowRight className="size-3" />
              </span>
              <span className="mt-1 block font-medium">{next.title}</span>
            </Link>
          )}
        </div>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-3">On this page</p>
          <ul className="mt-3 space-y-2 border-l border-line">
            {doc.blocks.map((b) => (
              <li key={b.h}>
                <a href={`#${anchor(b.h)}`} className="-ml-px block border-l border-transparent pl-3 text-[13px] text-fg-3 transition-colors hover:border-fg hover:text-fg">
                  {b.h}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
