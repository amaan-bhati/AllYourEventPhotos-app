import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocBody } from "@/app-ext/site/doc-body";
import { DOCS, findDoc } from "@/app-ext/site/docs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => DOCS.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = findDoc((await params).slug);
  if (!d) return {};
  return { title: `${d.title} · Docs`, description: d.summary, alternates: { canonical: `/docs/${d.slug}` } };
}

export default async function DocPage({ params }: Props) {
  const d = findDoc((await params).slug);
  if (!d) notFound();
  return <DocBody doc={d} />;
}
