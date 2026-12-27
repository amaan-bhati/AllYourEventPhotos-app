import { brand } from "../brand";
import { siteUrl } from "./config";
import { FEATURES, SITE_FAQS, USE_CASES } from "./content";
import { DOCS } from "./docs";

/** llms.txt (https://llmstxt.org): a map of the site for language models. */
export function llmsTxt(): string {
  const u = siteUrl();
  return [
    `# ${brand.name}`,
    "",
    `> ${brand.tagline} ${brand.description}`,
    "",
    "Private event photo sharing: hosts upload an event once, share one link with a 4 digit PIN, and guests take a selfie to get only the photos they appear in. Selfies are compared in memory and never stored. No app or account for guests. The core is open source (AGPL 3.0).",
    "",
    "## Features",
    ...FEATURES.map((f) => `- [${f.name}](${u}/features/${f.slug}): ${f.blurb}`),
    "",
    "## Use cases",
    ...USE_CASES.map((c) => `- [${c.name}](${u}/use-cases/${c.slug}): ${c.blurb}`),
    "",
    "## Docs",
    ...DOCS.map((d) => `- [${d.title}](${u}/docs/${d.slug}): ${d.summary}`),
    "",
    "## Company",
    `- [About](${u}/about): Why the product exists and its principles.`,
    `- [FAQ](${u}/faq): Common questions about privacy, pricing and selfie search.`,
    `- [Open source](${u}/open-source): Self-host the core with Docker.`,
    `- [Privacy policy](${u}/privacy)`,
    `- [Terms of use](${u}/terms)`,
    "",
    "## Optional",
    `- [Full text for LLMs](${u}/llms-full.txt): Every docs page and FAQ answer in one file.`,
    `- [Source code](${brand.coreRepo})`,
    "",
  ].join("\n");
}

/** Every docs page and FAQ as plain markdown. */
export function llmsFullTxt(): string {
  const out = [`# ${brand.name}`, "", `> ${brand.tagline} ${brand.description}`, ""];
  for (const d of DOCS) {
    out.push(`## ${d.title}`, "", d.summary, "");
    for (const b of d.blocks) {
      out.push(`### ${b.h}`, "");
      b.p?.forEach((t) => out.push(t, ""));
      b.steps?.forEach((t, i) => out.push(`${i + 1}. ${t}`));
      b.list?.forEach((t) => out.push(`- ${t}`));
      b.table?.forEach(([k, v]) => out.push(`- ${k}: ${v}`));
      if (b.steps || b.list || b.table) out.push("");
      if (b.code) out.push("```sh", b.code, "```", "");
      if (b.tip) out.push(`Tip: ${b.tip}`, "");
    }
  }
  out.push("## FAQ", "");
  for (const f of [...SITE_FAQS, ...FEATURES.flatMap((x) => x.faqs)]) out.push(`### ${f.q}`, "", f.a, "");
  return out.join("\n");
}
